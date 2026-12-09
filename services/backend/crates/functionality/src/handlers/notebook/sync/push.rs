use std::sync::Arc;

use axum::{
    Extension,
    extract::{Request, State},
    response::Response,
};
use worker::{Context, Env};

use super::cache::private;
use crate::models::notebook::BODY;
use crate::queries::notebook::records::Store;
use crate::services::accounts::access::origin;
use crate::services::notebook::{
    live,
    records::{Locker, changes, now},
    sync::{
        owner,
        push::{receipt, sealed},
    },
};
use atlas_infrastructure::data::store::Db;
use atlas_interface::{
    request::{header, json_body},
    response::{Failure, Result, reply},
};

#[worker::send]
pub(crate) async fn save(
    State(env): State<Env>,
    context: Option<Extension<Arc<Context>>>,
    req: Request,
) -> Result<Response> {
    origin::require(&req, &env)?;
    json_content(&req)?;
    let db = Db::open(&env)?;
    let student = owner(&db, &req, &env).await?;
    let client = live::client(req.uri())?;
    let changes = changes(&json_body(req, BODY).await?)?;
    let locker = Locker::open(&env, &student.id)?;

    let items = sealed(&locker, &changes)?;
    let rows = Store::new(&db, &student.id).save(&items, now()).await?;
    let (body, cursor) = receipt(&locker, &changes, &rows)?;

    if let Some(cursor) = cursor {
        live::announce(&env, context, &student.id, cursor, client).await;
    }

    Ok(private(reply(200, body)))
}

fn json_content(req: &Request) -> Result<()> {
    let kind = header(req.headers(), "content-type").to_ascii_lowercase();

    if kind.split(';').next().map(str::trim) != Some("application/json") {
        return Err(Failure(
            415,
            "UNSUPPORTED_MEDIA_TYPE",
            "Envie os registros em JSON.",
        ));
    }

    Ok(())
}
