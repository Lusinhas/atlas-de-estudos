use axum::extract::{Path, Request, State};
use axum::response::Response;
use serde_json::{Value, json};
use std::collections::BTreeMap;
use worker::D1PreparedStatement;

use super::read;
use crate::features::account::authorize;
use crate::platform::http::request::json_body;
use crate::platform::http::response::{Failure, Result};
use crate::platform::store::Db;

pub fn transcription(
    section: &str,
    data: &Value,
    old: Option<&Value>,
    map: &mut BTreeMap<String, Value>,
) -> Result<()> {
    let keys: &[&str] = match section {
        "questions" => &["statement", "choices", "answer", "context"],
        "essays" => &["title", "theme", "context"],
        _ => return Ok(()),
    };
    let changed = old.is_none()
        || keys
            .iter()
            .any(|k| data.get(k).is_some_and(|v| old.is_none_or(|o| v != &o[k])));
    let meta = map
        .get("metadata")
        .cloned()
        .or_else(|| old.map(|r| r["metadata"].clone()))
        .unwrap_or(json!({}));

    if !meta.is_object() {
        return Err(Failure::input());
    }

    let mut meta = meta;

    if changed || data.get("verified").is_some() {
        if !meta["transcription"].is_object() {
            meta["transcription"] = json!({});
        }

        let verified = !changed && data["verified"].as_bool() == Some(true);

        meta["transcription"]["status"] =
            json!(if verified { "verified" } else { "pending" });
        map.insert("metadata".into(), meta);
    }

    Ok(())
}

pub fn guard(
    db: &Db,
    name: &str,
    id: &str,
    old: &Value,
    data: &Value,
) -> Result<D1PreparedStatement> {
    if !data["revision"].is_string() {
        return Err(Failure::input());
    }

    if data["revision"] != old["revision"] {
        return Err(Failure::conflict());
    }

    let table = crate::features::editor::fields::section(name)?.table;
    db.guard(
        &format!("SELECT 1 FROM {table} WHERE id=?2 AND coalesce(
            (SELECT revision FROM editorial_revisions WHERE resource=?1 AND id=?2),?3)=?3"),
        &[json!(name), json!(id), old["revision"].clone()],
    )
}

pub fn bump(db: &Db, resource: &str, id: &str) -> Result<D1PreparedStatement> {
    db.sql(
        "INSERT INTO editorial_revisions (resource,id,revision)
        VALUES (?,?,lower(hex(randomblob(16)))) ON CONFLICT(resource,id)
        DO UPDATE SET revision=excluded.revision",
        &[json!(resource), json!(id)],
    )
}

#[worker::send]
pub async fn hints(
    State(env): State<worker::Env>,
    Path(id): Path<String>,
    req: Request,
) -> Result<Response> {
    let db = Db::open(&env)?;
    let admin = authorize(&db, &req, &env).await?;
    let section = read::resource(&req)?;
    let current = read::detail(&db, section, &id).await?;
    let data = json_body(req, 4096).await?;
    let hints = data["hints"]
        .as_array()
        .filter(|h| {
            h.len() <= 2
                && h.iter()
                    .all(|v| v.as_str().is_some_and(|s| s.chars().count() <= 500))
        })
        .ok_or_else(Failure::input)?;
    let condition = if data.get("revision").is_some() {
        guard(&db, section.name, &id, &current, &data)?
    } else {
        db.guard("SELECT 1 FROM questions WHERE id=?", &[json!(id)])?
    };

    db.commit(vec![
        condition,
        db.sql(
            "UPDATE questions SET metadata=json_set(metadata,
        '$.hints',json(?)) WHERE id=?",
            &[json!(hints), json!(id)],
        )?,
        bump(&db, "questions", &id)?,
        admin.audit(&db, "hints", "questions", &id)?,
    ])
    .await?;
    read::respond(&db, section, &id, 200).await
}
