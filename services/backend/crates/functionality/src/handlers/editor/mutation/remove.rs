use axum::extract::{Path, Request, State};
use serde_json::json;

use crate::handlers::editor::records::read;
use crate::queries::editor::records::{detail::detail, revision::guard, statements};
use crate::queries::editor::relations;
use crate::services::accounts::access::authorize;
use atlas_infrastructure::data::store::Db;
use atlas_interface::request::query;
use atlas_interface::response::{Failure, Result, reply};

#[worker::send]
pub(crate) async fn remove(
    State(env): State<worker::Env>,
    Path(id): Path<String>,
    req: Request,
) -> Result<axum::response::Response> {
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
    atlas_infrastructure::data::cache::changed();

    Ok(reply(200, json!({ "ok": true, "id": id })))
}
