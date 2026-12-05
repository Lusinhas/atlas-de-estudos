use axum::extract::{Path, Request, State};
use serde_json::json;

use crate::features::account::authorize;
use crate::features::editor::{
    fields, media,
    records::{read, review},
};
use crate::platform::http::response::{Result, reply};
use crate::platform::store::Db;

#[worker::send]
pub async fn remove(
    State(env): State<worker::Env>,
    Path(id): Path<String>,
    req: Request,
) -> Result<axum::response::Response> {
    let db = Db::open(&env)?;
    let admin = authorize(&db, &req, &env).await?;
    let section = read::resource(&req)?;
    let record = read::detail(&db, section, &id).await?;
    let args = [json!(id)];
    let mut writes = vec![
        review::guard(&db, section.name, &id, &record, &record)?,
        fields::removable(&db, section.name, &id)?,
    ];

    if section.name == "assets" {
        writes.extend(media::retire(&db, &id, &record).await?);
    }

    if section.name == "questions" {
        for table in ["question_choices", "question_solutions"] {
            writes.push(
                db.sql(&format!("DELETE FROM {table} WHERE question_id=?"), &args)?,
            );
        }
    }

    writes.push(db.sql(&format!("DELETE FROM {} WHERE id=?", section.table), &args)?);
    writes.push(db.sql(
        "DELETE FROM editorial_revisions WHERE resource=? AND id=?",
        &[json!(section.name), json!(id)],
    )?);
    writes.push(admin.audit(&db, "delete", section.name, &id)?);
    db.commit(writes).await?;

    Ok(reply(200, json!({ "ok": true, "id": id })))
}
