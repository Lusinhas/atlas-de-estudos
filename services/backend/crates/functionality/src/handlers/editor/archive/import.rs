use axum::extract::{Request, State};
use axum::response::Response;
use serde_json::json;
use worker::Env;

use crate::models::editor::archive::TABLES;
use crate::services::accounts::access::authorize;
use crate::services::editor::archive::unpack::unpack;
use crate::services::editor::intake::Restoration;
use atlas_infrastructure::data::store::Db;
use atlas_interface::request::form;
use atlas_interface::response::{Failure, Result, reply};

#[worker::send]
pub(crate) async fn import(State(env): State<Env>, req: Request) -> Result<Response> {
    let db = Db::open(&env)?;
    let admin = authorize(&db, &req, &env).await?;
    let form = form(req, 24 * 1024 * 1024).await?;
    let Some(worker::FormEntry::File(file)) = form.get("file") else {
        return Err(Failure::input());
    };
    let (manifest, files) = unpack(&file.bytes().await?)?;
    let mut run = Restoration::open(&env, &db, files).await?;

    for &t in TABLES.iter().filter(|t| t.independent()) {
        if let Some(path) = manifest.files.get(t.section()) {
            run.section(t, path).await?;
        }
    }

    let revision = manifest
        .volume
        .as_ref()
        .map_or("legacy", |v| v.revision.as_str());
    let audit = admin.audit(&db, "import", "archive", revision)?;
    let (counts, created) = run.finish(audit).await?;

    Ok(reply(
        200,
        json!({
            "ok": true,
            "imported": counts,
            "revision": revision,
            "createdAreas": created
        }),
    ))
}
