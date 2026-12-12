use axum::{
    extract::{Path, Request, State},
    response::Response,
};
use serde_json::json;

use crate::handlers::editor::records::read;
use crate::queries::editor::records::{detail::detail, revision::guard, statements};
use crate::queries::editor::relations;
use crate::services::accounts::access::authorize;
use atlas_infrastructure::queries::Db;
use atlas_infrastructure::services::cache;
use atlas_interface::models::{Failure, Result, reply};
use atlas_interface::services::query;
use worker::Env;

#[worker::send]
pub(crate) async fn remove(
    State(env): State<Env>,
    Path(id): Path<String>,
    req: Request,
) -> Result<Response> {
    let db = Db::open(&env)?;
    let admin = authorize(&db, &req, &env).await?;
    let section = read::resource(&req)?;
    let revision = query(req.uri(), "revision")
        .filter(|value| !value.is_empty())
        .ok_or_else(Failure::input)?;
    let record = detail(&db, section, &id).await?;
    let request = json!({ "revision": revision });

    relations::release(&db, section.name, &id).await?;

    let mut writes = vec![
        guard(&db, section.name, &id, &record, &request)?,
        relations::removable(&db, section.name, &id)?,
    ];

    writes.extend(relations::cascade(&db, section, &id, &record).await?);
    writes.extend(statements::erase(&db, section, &id)?);
    writes.push(admin.audit(&db, "delete", section.name, &id)?);
    db.commit(writes).await?;
    cache::changed();

    Ok(reply(200, json!({ "ok": true, "id": id })))
}
