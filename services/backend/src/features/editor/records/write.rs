use axum::extract::{Path, Request, State};
use axum::response::Response;
use serde_json::json;
use worker::Env;

use super::{children, read, review};
use crate::features::account::authorize;
use crate::features::editor::{fields, media};
use crate::platform::crypto::random;
use crate::platform::http::request::{identifier, json_body};
use crate::platform::http::response::{Result, reply};
use crate::platform::store::Db;

#[worker::send]
pub async fn create(State(env): State<Env>, req: Request) -> Result<Response> {
    save(env, req, None).await
}

#[worker::send]
pub async fn edit(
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
    let mut data = json_body(req, 96 * 1024).await?;

    if let Some(sol) = data.get("solution").cloned() {
        data["solutions"] = if sol.is_null() {
            json!([])
        } else {
            json!([sol])
        };
    }

    let existing = target.is_some();
    let id = target
        .or_else(|| data["id"].as_str().map(str::to_owned))
        .unwrap_or_else(|| random(16));
    identifier(&id)?;

    let old = if existing {
        Some(read::detail(&db, section, &id).await?)
    } else {
        None
    };
    let mut map = fields::values(section, &data, old.as_ref())?;
    review::transcription(section.name, &data, old.as_ref(), &mut map)?;

    let mut writes = fields::check_links(&db, &map)?;

    if let Some(old) = old {
        writes.push(review::guard(&db, section.name, &id, &old, &data)?);

        if !map.is_empty() {
            let set = map
                .keys()
                .map(|k| format!("{k}=?"))
                .collect::<Vec<_>>()
                .join(",");
            let mut args = map.into_values().collect::<Vec<_>>();

            args.push(json!(id));
            writes.push(db.sql(
                &format!("UPDATE {} SET {set} WHERE id=?", section.table),
                &args,
            )?);
        }
    } else {
        map.insert("id".into(), json!(id));

        let cols = map.keys().cloned().collect::<Vec<_>>().join(",");
        let placeholders = vec!["?"; map.len()].join(",");

        writes.push(db.sql(
            &format!(
                "INSERT INTO {} ({cols},created_at)
            VALUES ({placeholders},strftime('%Y-%m-%dT%H:%M:%fZ','now'))",
                section.table
            ),
            &map.into_values().collect::<Vec<_>>(),
        )?);
    }

    if section.name == "questions" {
        writes.extend(children::replace(&db, &id, &data)?);
    }

    writes.push(review::bump(&db, section.name, &id)?);
    writes.push(admin.audit(
        &db,
        if existing { "update" } else { "create" },
        section.name,
        &id,
    )?);
    db.commit(writes).await?;
    read::respond(&db, section, &id, if existing { 200 } else { 201 }).await
}

#[worker::send]
pub async fn remove(
    State(env): State<Env>,
    Path(id): Path<String>,
    req: Request,
) -> Result<Response> {
    let db = Db::open(&env)?;
    let admin = authorize(&db, &req, &env).await?;
    let s = read::resource(&req)?;
    let record = read::detail(&db, s, &id).await?;
    let args = [json!(id)];
    let mut writes = vec![
        review::guard(&db, s.name, &id, &record, &record)?,
        fields::removable(&db, s.name, &id)?,
    ];

    if s.name == "assets" {
        writes.extend(media::retire(&db, &id, &record).await?);
    }

    if s.name == "questions" {
        for table in ["question_choices", "question_solutions"] {
            writes.push(
                db.sql(&format!("DELETE FROM {table} WHERE question_id=?"), &args)?,
            );
        }
    }

    writes.push(db.sql(&format!("DELETE FROM {} WHERE id=?", s.table), &args)?);
    writes.push(db.sql(
        "DELETE FROM editorial_revisions WHERE resource=? AND id=?",
        &[json!(s.name), json!(id)],
    )?);
    writes.push(admin.audit(&db, "delete", s.name, &id)?);
    db.commit(writes).await?;

    Ok(reply(200, json!({ "ok": true, "id": id })))
}
