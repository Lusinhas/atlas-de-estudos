use axum::extract::{Request, State};
use axum::response::Response;
use serde_json::{Value, json};

use crate::features::account::authorize;
use crate::features::archive::format::{TABLES, unpack};
use crate::features::archive::restore;
use crate::platform::http::request::form;
use crate::platform::http::response::{Failure, Result, reply};
use crate::platform::store::Db;

#[worker::send]
pub async fn import(State(env): State<worker::Env>, req: Request) -> Result<Response> {
    let db = Db::open(&env)?;
    let admin = authorize(&db, &req, &env).await?;
    let form = form(req, 24 * 1024 * 1024).await?;
    let Some(worker::FormEntry::File(file)) = form.get("file") else {
        return Err(Failure::input());
    };
    let (manifest, mut files) = unpack(&file.bytes().await?)?;
    let now = db
        .one("SELECT strftime('%Y-%m-%dT%H:%M:%fZ','now') AS time", &[])
        .await?
        .unwrap()["time"]
        .as_str()
        .unwrap()
        .to_owned();
    let mut writes = vec![];
    let mut counts = json!({});

    for &t in TABLES.iter().filter(|t| t.independent()) {
        let Some(path) = manifest.files.get(t.section()) else {
            continue;
        };
        let raw = files
            .remove(path.trim_start_matches("./"))
            .ok_or_else(Failure::input)?;
        let rows: Vec<Value> =
            serde_json::from_slice(&raw).map_err(|_| Failure::input())?;

        counts[t.section()] = json!(rows.len());

        for source in &rows {
            let mut row = restore::normalize(t, source, &now)?;

            if t.name == "institutions"
                && source["id"].is_null()
                && let Some(previous) = db
                    .one(
                        "SELECT id,created_at FROM institutions WHERE slug=?",
                        &[row["slug"].clone()],
                    )
                    .await?
            {
                row["id"] = previous["id"].clone();

                if source["createdAt"].is_null() {
                    row["created_at"] = previous["created_at"].clone();
                }
            }

            if t.name == "assets" {
                let key = source["path"].as_str().ok_or_else(Failure::input)?;
                let bytes = files
                    .remove(key.trim_start_matches("./"))
                    .ok_or_else(Failure::input)?;

                writes.extend(super::media::stage(&env, &db, t, &row, bytes).await?);
            } else {
                writes.extend(restore::upsert(&db, t, &row, None)?);
            }

            if t.name == "questions" {
                writes.extend(restore::children(&db, &row, source, &now)?);
            }
        }
    }

    if !files.is_empty() {
        return Err(Failure::input());
    }

    let revision = manifest
        .volume
        .as_ref()
        .map_or("legacy", |v| v.revision.as_str());

    writes.push(admin.audit(&db, "import", "archive", revision)?);
    db.commit(writes).await?;

    Ok(reply(
        200,
        json!({
            "ok": true,
            "imported": counts,
            "revision": revision
        }),
    ))
}
