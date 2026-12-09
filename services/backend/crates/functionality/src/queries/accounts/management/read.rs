use serde_json::{Value, json};

use atlas_infrastructure::data::store::Db;
use atlas_interface::response::{Failure, Result};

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

pub(crate) fn student(mut row: Value) -> Value {
    row["emailVerified"] = json!(row["emailVerified"].as_u64() == Some(1));
    row["disabled"] = json!(row["disabled"].as_u64() == Some(1));
    row
}
