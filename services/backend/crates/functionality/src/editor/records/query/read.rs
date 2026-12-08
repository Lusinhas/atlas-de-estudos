use axum::extract::{Path, Request, State};
use axum::response::Response;
use serde_json::{Value, json};
use worker::Env;

use crate::accounts::account::authorize;
use crate::editor::content::{
    fields::{Section, decode, section},
    lesson,
};
use atlas_infrastructure::data::store::Db;
use atlas_interface::response::{Failure, Result, reply};

pub fn resource(req: &Request) -> Result<Section> {
    section(req.uri().path().split('/').nth(3).unwrap_or(""))
}

#[worker::send]
pub async fn item(
    State(env): State<Env>,
    Path(id): Path<String>,
    req: Request,
) -> Result<Response> {
    let db = Db::open(&env)?;
    authorize(&db, &req, &env).await?;
    respond(&db, resource(&req)?, &id, 200).await
}

pub async fn respond(db: &Db, s: Section, id: &str, status: u16) -> Result<Response> {
    let item = detail(db, s, id).await?;
    let mut result = item.clone();

    result["item"] = item;

    Ok(reply(status, result))
}

pub async fn detail(db: &Db, s: Section, id: &str) -> Result<Value> {
    let sql = format!(
        "SELECT t.*,r.revision AS revision FROM {} t LEFT JOIN
        editorial_revisions r ON r.resource=? AND r.id=t.id WHERE t.id=?",
        s.table
    );
    let mut row = decode(
        &db.one(&sql, &[json!(s.name), json!(id)])
            .await?
            .ok_or_else(Failure::missing)?,
    );

    if row["revision"].is_null() {
        row["revision"] = json!(atlas_infrastructure::crypto::hash(
            row.to_string().as_bytes()
        ));
    }

    match s.name {
        "questions" => question(db, id, &mut row).await?,
        "lessons" => row["check"] = lesson::read(db, &row).await?,
        "courses" | "areas" => {
            row["iconAsset"] = preview(db, &row["iconAssetId"]).await?
        }
        _ => {}
    }

    Ok(row)
}

async fn question(db: &Db, id: &str, row: &mut Value) -> Result<()> {
    row["choices"] = children(db, id, "question_choices", "position,letter").await?;
    row["solutions"] = children(db, id, "question_solutions", "created_at,id").await?;
    row["solution"] = row["solutions"][0].clone();
    row["hints"] = row["metadata"]["hints"]
        .as_array()
        .map_or(json!([]), |a| json!(a));

    Ok(())
}

async fn preview(db: &Db, id: &Value) -> Result<Value> {
    if id.is_null() {
        return Ok(Value::Null);
    }

    let sql =
        "SELECT id,key,alt,mime,'/api/assets/'||key AS url FROM assets WHERE id=?";
    let asset = db.one(sql, std::slice::from_ref(id)).await?;

    Ok(asset.unwrap_or(Value::Null))
}

async fn children(db: &Db, id: &str, table: &str, order: &str) -> Result<Value> {
    let sql = format!("SELECT * FROM {table} WHERE question_id=? ORDER BY {order}");
    Ok(json!(
        db.rows(&sql, &[json!(id)])
            .await?
            .iter()
            .map(decode)
            .collect::<Vec<_>>()
    ))
}
