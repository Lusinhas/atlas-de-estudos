use axum::extract::{Request, State};
use axum::response::Response;
use serde_json::{Value, json};
use worker::Env;

use crate::features::account::authorize_admin;
use crate::platform::store::Db;
use crate::transport::request::{page, query};
use crate::transport::response::{Failure, Result, reply};

const FIELDS: &str = "id,email,email_verified AS emailVerified,disabled,role,
    created_at AS createdAt";

#[worker::send]
pub(super) async fn list(State(env): State<Env>, req: Request) -> Result<Response> {
    let db = Db::open(&env)?;
    authorize_admin(&db, &req, &env).await?;
    let page_no = page(req.uri(), "page", 1, 10_000)?;
    let size = page(req.uri(), "pageSize", 25, 100)?;
    let search = query(req.uri(), "search").unwrap_or_default();
    let filter = "FROM student_users WHERE instr(lower(email),lower(?))>0";
    let count = db
        .one(
            &format!("SELECT count(*) AS total {filter}"),
            &[json!(search)],
        )
        .await?
        .ok_or_else(Failure::missing)?;
    let items = db
        .rows(
            &format!(
                "SELECT {FIELDS} {filter} ORDER BY created_at DESC,id LIMIT ? OFFSET ?"
            ),
            &[json!(search), json!(size), json!((page_no - 1) * size)],
        )
        .await?;

    Ok(reply(
        200,
        json!({
            "items": items.into_iter().map(student).collect::<Vec<_>>(),
            "total": count["total"],
            "page": page_no,
            "pageSize": size
        }),
    ))
}

pub(super) async fn get(db: &Db, id: &str) -> Result<Value> {
    db.one(
        &format!("SELECT {FIELDS} FROM student_users WHERE id=?"),
        &[json!(id)],
    )
    .await?
    .map(student)
    .ok_or_else(Failure::missing)
}

fn student(mut row: Value) -> Value {
    row["emailVerified"] = json!(row["emailVerified"].as_u64() == Some(1));
    row["disabled"] = json!(row["disabled"].as_u64() == Some(1));
    row
}
