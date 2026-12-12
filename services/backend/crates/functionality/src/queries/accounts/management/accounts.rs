use serde_json::{Value, json};
use worker::D1PreparedStatement;

use atlas_infrastructure::queries::Db;
use atlas_interface::models::Result;

pub(crate) fn creatable(
    db: &Db,
    ready: bool,
    verification: Option<bool>,
) -> Result<D1PreparedStatement> {
    db.guard(
        "SELECT 1 FROM student_settings WHERE id=1
             AND (coalesce(?2,email_verification_required)=0 OR ?1=1)",
        &[json!(ready), json!(verification)],
    )
}

pub(crate) fn insert(
    db: &Db,
    id: &str,
    address: &str,
    password: &str,
    role: &str,
) -> Result<D1PreparedStatement> {
    db.sql(
        "INSERT INTO student_users(id,email,password_hash,role) VALUES(?,?,?,?)",
        &[json!(id), json!(address), json!(password), json!(role)],
    )
}

pub(crate) fn update(db: &Db, args: &[Value; 3]) -> Result<D1PreparedStatement> {
    db.sql(
        "UPDATE student_users
         SET disabled=coalesce(?2,disabled),role=coalesce(?3,role) WHERE id=?1",
        args,
    )
}
