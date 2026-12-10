use axum::{
    extract::{Request, State},
    response::Response,
};
use serde_json::json;

use crate::handlers::editor::records::read;
use crate::models::editor::records::Section;
use crate::queries::editor::purge::{self, count};
use crate::services::accounts::access::authorize;
use atlas_infrastructure::queries::Db;
use atlas_infrastructure::services::cache;
use atlas_interface::models::{Failure, Result, reply};
use atlas_interface::services::query;
use worker::Env;

#[worker::send]
pub(crate) async fn purge(State(env): State<Env>, req: Request) -> Result<Response> {
    let db = Db::open(&env)?;
    let admin = authorize(&db, &req, &env).await?;
    let section = read::resource(&req)?;

    confirmed(&req, section)?;

    let total = db.one(&count(section), &[]).await?;
    let deleted = total.and_then(|row| row["total"].as_u64()).unwrap_or(0);
    let mut writes = purge::purge(&db, section)?;

    writes.push(admin.audit(&db, "purge", section.name, "")?);
    db.commit(writes).await?;
    cache::changed();

    Ok(reply(
        200,
        json!({
            "ok": true,
            "section": section.name,
            "deleted": deleted
        }),
    ))
}

fn confirmed(req: &Request, section: Section) -> Result<()> {
    if query(req.uri(), "confirm").as_deref() == Some(section.name) {
        return Ok(());
    }

    Err(Failure::input())
}
