use axum::extract::{Path, Request, State};
use axum::response::Response;
use worker::Env;

use crate::models::editor::records::{Section, section};
use crate::queries::editor::records::detail::detail;
use crate::services::accounts::access::authorize;
use atlas_infrastructure::data::store::Db;
use atlas_interface::response::{Result, reply};

pub(crate) fn resource(req: &Request) -> Result<Section> {
    section(req.uri().path().split('/').nth(3).unwrap_or(""))
}

#[worker::send]
pub(crate) async fn item(
    State(env): State<Env>,
    Path(id): Path<String>,
    req: Request,
) -> Result<Response> {
    let db = Db::open(&env)?;
    authorize(&db, &req, &env).await?;
    respond(&db, resource(&req)?, &id, 200).await
}

pub(crate) async fn respond(
    db: &Db,
    s: Section,
    id: &str,
    status: u16,
) -> Result<Response> {
    let item = detail(db, s, id).await?;
    let mut result = item.clone();

    result["item"] = item;

    Ok(reply(status, result))
}
