use axum::{
    extract::{Request, State},
    response::Response,
};
use serde_json::json;
use worker::{Env, FormEntry};

use crate::models::editor::archive::TABLES;
use crate::services::accounts::access::authorize;
use crate::services::editor::archive::unpack::unpack;
use crate::services::editor::intake::Restoration;
use atlas_infrastructure::queries::Db;
use atlas_interface::models::{Failure, Result, reply};
use atlas_interface::services::form;

#[worker::send]
pub(crate) async fn import(State(env): State<Env>, req: Request) -> Result<Response> {
    let db = Db::open(&env)?;
    let admin = authorize(&db, &req, &env).await?;
    let form = form(req, 24 * 1024 * 1024).await?;
    let Some(FormEntry::File(file)) = form.get("file") else {
        return Err(Failure::input());
    };
    let (manifest, files) = unpack(&file.bytes().await?)?;
    let mut run = Restoration::open(&env, &db, files).await?;

    for &t in TABLES.iter().filter(|t| t.independent()) {
        if let Some(path) = manifest.files.get(t.section()) {
            run.section(t, path).await?;
        }
    }

    if let Some(message) = run.gap().await? {
        let error = json!({"code": "PACKAGE_CONFLICT", "message": message});

        return Ok(reply(409, json!({ "error": error })));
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
