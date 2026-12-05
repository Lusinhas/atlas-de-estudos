use axum::extract::{Path, Request, State};
use axum::response::Response;
use serde_json::{Value, json};
use worker::Env;

use crate::features::account::authorize;
use crate::features::editor::fields::{Section, decode, section};
use crate::platform::http::request::{page, query};
use crate::platform::http::response::{Failure, Result, reply};
use crate::platform::store::Db;

pub fn resource(req: &Request) -> Result<Section> {
    section(req.uri().path().split('/').nth(3).unwrap_or(""))
}

#[worker::send]
pub async fn list(State(env): State<Env>, req: Request) -> Result<Response> {
    let db = Db::open(&env)?;
    authorize(&db, &req, &env).await?;

    let s = resource(&req)?;
    let page_no = page(req.uri(), "page", 1, 10000)?;
    let limit = page(req.uri(), "pageSize", 25, 100)?;
    let search = query(req.uri(), "search").unwrap_or_default();
    let filter = format!(
        "FROM {} WHERE instr(lower({}),lower(?))>0",
        s.table, s.search
    );
    let total = db
        .one(&format!("SELECT count(*) AS n {filter}"), &[json!(search)])
        .await?
        .unwrap()["n"]
        .as_u64()
        .unwrap_or_default();
    let items = db
        .rows(
            &format!(
                "SELECT *, (SELECT revision FROM editorial_revisions WHERE resource=? AND id={}.id) AS revision {filter} ORDER BY {},id LIMIT ? OFFSET ?",
                s.table,
                s.search
            ),
            &[json!(s.name), json!(search), json!(limit), json!((page_no - 1) * limit)],
        )
        .await?;

    Ok(reply(
        200,
        json!({
            "items": items.iter().map(decode).collect::<Vec<_>>(),
            "total": total,
            "page": page_no,
            "pageSize": limit,
            "pageCount": total.div_ceil(limit as u64)
        }),
    ))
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
        row["revision"] =
            json!(crate::platform::crypto::hash(row.to_string().as_bytes()));
    }

    if s.name == "questions" {
        row["choices"] =
            children(db, id, "question_choices", "position,letter").await?;
        row["solutions"] =
            children(db, id, "question_solutions", "created_at,id").await?;
        row["solution"] = row["solutions"][0].clone();
        row["hints"] = row["metadata"]["hints"]
            .as_array()
            .map_or(json!([]), |a| json!(a));
    }

    Ok(row)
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
