use axum::{
    extract::{Request, State},
    http::{HeaderMap, StatusCode, header},
    response::{IntoResponse, Response},
};
use worker::Env;

use crate::queries::accounts::site::{record::Brand, write};
use crate::{
    services::accounts::site::image,
    services::accounts::{access::authorize_admin, site::fields::Change},
};
use atlas_infrastructure::data::store::Db;
use atlas_interface::{
    request::{fresh, header as value, json_body},
    response::{Failure, Result, reply},
};

const SHARED: &str = "public, max-age=0, s-maxage=60";

const BODY: usize = image::LIMIT * 3 / 2;

#[worker::send]
pub(crate) async fn public(
    State(env): State<Env>,
    headers: HeaderMap,
) -> Result<Response> {
    let brand = Brand::load(&Db::open(&env)?).await?;
    let etag = format!("\"{}\"", brand.version());
    let fields = [
        (header::CACHE_CONTROL, SHARED.to_owned()),
        (header::ETAG, etag.clone()),
    ];

    if fresh(&headers, &etag) {
        return Ok((StatusCode::NOT_MODIFIED, fields).into_response());
    }

    Ok((fields, reply(200, brand.public())).into_response())
}

#[worker::send]
pub(crate) async fn read(State(env): State<Env>, req: Request) -> Result<Response> {
    let db = Db::open(&env)?;
    authorize_admin(&db, &req, &env).await?;

    Ok(reply(200, Brand::load(&db).await?.admin()))
}

#[worker::send]
pub(crate) async fn update(State(env): State<Env>, req: Request) -> Result<Response> {
    let db = Db::open(&env)?;
    let admin = authorize_admin(&db, &req, &env).await?;

    json_content(req.headers())?;

    let change = Change::parse(&json_body(req, BODY).await?)?;
    let current = Brand::load(&db).await?;
    let plan = change.plan(&current.state);

    if !plan.edits.is_empty() {
        let statements = write::statements(&env, &db, &admin, &current, plan).await?;

        db.commit(statements).await?;
    }

    Ok(reply(200, Brand::load(&db).await?.admin()))
}

fn json_content(headers: &HeaderMap) -> Result<()> {
    let kind = value(headers, "content-type").to_ascii_lowercase();

    if kind.split(';').next().map(str::trim) != Some("application/json") {
        return Err(Failure(
            415,
            "UNSUPPORTED_MEDIA_TYPE",
            "Envie a identidade do site em JSON.",
        ));
    }

    Ok(())
}
