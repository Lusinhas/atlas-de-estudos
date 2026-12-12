use serde_json::{Value, json};

use atlas_infrastructure::queries::Db;
use atlas_interface::models::{Failure, Result};

pub(crate) const FIELDS: &str =
    "id,email,email_verified AS emailVerified,disabled,role,
    created_at AS createdAt";

pub(crate) async fn get(db: &Db, id: &str) -> Result<Value> {
    db.one(
        &format!("SELECT {FIELDS} FROM student_users WHERE id=?"),
        &[json!(id)],
    )
    .await?
    .map(student)
    .ok_or_else(Failure::missing)
}

pub(crate) async fn page(
    db: &Db,
    search: &str,
    size: usize,
    page_no: usize,
) -> Result<(u64, Vec<Value>)> {
    let filter = "FROM student_users WHERE instr(lower(email),lower(?))>0";
    let select = format!(
        "SELECT {FIELDS}
         {filter}
         ORDER BY created_at DESC,id
         LIMIT ? OFFSET ?"
    );

    db.counted_page(
        filter,
        &[json!(search)],
        &select,
        &[json!(size), json!((page_no - 1) * size)],
    )
    .await
}

pub(crate) fn student(mut row: Value) -> Value {
    row["emailVerified"] = json!(row["emailVerified"].as_u64() == Some(1));
    row["disabled"] = json!(row["disabled"].as_u64() == Some(1));
    row
}
