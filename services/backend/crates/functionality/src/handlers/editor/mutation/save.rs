use axum::{
    extract::{Path, Request, State},
    response::Response,
};
use serde_json::Value;
use worker::Env;

use crate::handlers::editor::records::read;
use crate::models::editor::records::Section;
use crate::queries::editor::records::detail::detail;
use crate::services::accounts::access::authorize;
use crate::services::editor::records::prepare;
use atlas_infrastructure::queries::Db;
use atlas_infrastructure::services::cache;
use atlas_infrastructure::services::crypto::random;
use atlas_interface::models::Result;
use atlas_interface::services::{identifier, json_body};

#[worker::send]
pub(crate) async fn create(State(env): State<Env>, req: Request) -> Result<Response> {
    save(env, req, None).await
}

#[worker::send]
pub(crate) async fn edit(
    State(env): State<Env>,
    Path(id): Path<String>,
    req: Request,
) -> Result<Response> {
    save(env, req, Some(id)).await
}

async fn save(env: Env, req: Request, target: Option<String>) -> Result<Response> {
    let db = Db::open(&env)?;
    let admin = authorize(&db, &req, &env).await?;
    let section = read::resource(&req)?;

    let data = json_body(req, 96 * 1024).await?;
    let (id, previous) = locate(&db, section, &data, target).await?;
    let (action, status) = if previous.is_some() {
        ("update", 200)
    } else {
        ("create", 201)
    };
    let mut batch = prepare(&db, section, &id, &data, previous.as_ref()).await?;

    batch.push(admin.audit(&db, action, section.name, &id)?);
    db.commit(batch).await?;
    cache::changed();

    read::respond(&db, section, &id, status).await
}

async fn locate(
    db: &Db,
    section: Section,
    data: &Value,
    target: Option<String>,
) -> Result<(String, Option<Value>)> {
    let Some(id) = target else {
        let id = data["id"]
            .as_str()
            .map(str::to_owned)
            .unwrap_or_else(|| random(16));
        identifier(&id)?;

        return Ok((id, None));
    };

    identifier(&id)?;

    let previous = detail(db, section, &id).await?;
    Ok((id, Some(previous)))
}
