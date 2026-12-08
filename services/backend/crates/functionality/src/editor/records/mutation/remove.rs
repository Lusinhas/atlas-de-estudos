use axum::extract::{Path, Request, State};
use serde_json::{Value, json};
use worker::D1PreparedStatement;

use crate::accounts::account::authorize;
use crate::editor::{
    content::{fields::Section, lesson},
    media,
    records::{
        query::{read, review},
        relations,
    },
};
use atlas_infrastructure::data::store::Db;
use atlas_interface::request::query;
use atlas_interface::response::{Failure, Result, reply};

#[worker::send]
pub async fn remove(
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
    let record = read::detail(&db, section, &id).await?;
    let request = json!({ "revision": revision });

    relations::release(&db, section.name, &id).await?;

    let args = [json!(id)];
    let mut writes = vec![
        review::guard(&db, section.name, &id, &record, &request)?,
        relations::removable(&db, section.name, &id)?,
    ];

    writes.extend(dependents(&db, section, &id, &record).await?);
    writes.push(db.sql(&format!("DELETE FROM {} WHERE id=?", section.table), &args)?);
    writes.push(db.sql(
        "DELETE FROM editorial_revisions WHERE resource=? AND id=?",
        &[json!(section.name), json!(id)],
    )?);
    writes.push(admin.audit(&db, "delete", section.name, &id)?);
    db.commit(writes).await?;
    atlas_infrastructure::data::cache::changed();

    Ok(reply(200, json!({ "ok": true, "id": id })))
}

async fn dependents(
    db: &Db,
    section: Section,
    id: &str,
    record: &Value,
) -> Result<Vec<D1PreparedStatement>> {
    match section.name {
        "assets" => media::retire(db, id, record).await,
        "questions" => ["question_choices", "question_solutions"]
            .iter()
            .map(|table| {
                db.sql(
                    &format!("DELETE FROM {table} WHERE question_id=?"),
                    &[json!(id)],
                )
            })
            .collect(),
        "lessons" => Ok(vec![lesson::forget(db, record)?]),
        "courses" => Ok(vec![db.sql(
            "DELETE FROM course_study_orders WHERE course_slug=?",
            std::slice::from_ref(&record["slug"]),
        )?]),
        _ => Ok(vec![]),
    }
}
