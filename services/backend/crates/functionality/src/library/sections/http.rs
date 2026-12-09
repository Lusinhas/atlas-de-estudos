use axum::{
    extract::{Request, State},
    http::{HeaderValue, header::CACHE_CONTROL},
    response::Response,
};
use worker::Env;

use super::{
    section::changes,
    visibility::{self, Visibility},
};
use crate::services::accounts::access::authorize_admin;
use atlas_infrastructure::data::store::Db;
use atlas_interface::{
    request::json_body,
    response::{Result, reply},
};

#[worker::send]
pub(super) async fn public(State(env): State<Env>) -> Result<Response> {
    let view = Visibility::current(&Db::open(&env)?).await?;
    let mut response = reply(200, view.public());

    response
        .headers_mut()
        .insert(CACHE_CONTROL, HeaderValue::from_static("public, max-age=5"));
    Ok(response)
}

#[worker::send]
pub(super) async fn read(State(env): State<Env>, req: Request) -> Result<Response> {
    let db = Db::open(&env)?;
    authorize_admin(&db, &req, &env).await?;

    Ok(reply(200, Visibility::load(&db).await?.listing()))
}

#[worker::send]
pub(super) async fn change(State(env): State<Env>, req: Request) -> Result<Response> {
    let db = Db::open(&env)?;
    let admin = authorize_admin(&db, &req, &env).await?;
    let wanted = changes(&json_body(req, 4096).await?)?;
    let current = Visibility::load(&db).await?;
    let mut writes = Vec::new();

    for (section, visible) in wanted {
        if current.shows(section) == visible {
            continue;
        }

        let [pending, update] = visibility::change(&db, section, visible)?;
        let action = if visible { "show" } else { "hide" };
        let audit = admin.audit(&db, action, "site_sections", section.key())?;

        writes.extend([pending, audit, update]);
    }

    if !writes.is_empty() {
        db.commit(writes).await?;
        Visibility::forget();
    }

    Ok(reply(200, Visibility::load(&db).await?.listing()))
}
