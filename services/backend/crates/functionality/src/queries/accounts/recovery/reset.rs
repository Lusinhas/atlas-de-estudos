use serde_json::{Value, json};
use worker::D1PreparedStatement;

use atlas_infrastructure::queries::Db;
use atlas_interface::models::Result;

pub(crate) async fn issue(
    db: &Db,
    digest: &str,
    address: &str,
) -> Result<Option<Value>> {
    db.one(
        "INSERT INTO student_password_resets(token_hash,student_id,expires_at)
             SELECT ?1,id,unixepoch()+900 FROM student_users
             WHERE email=?2 AND disabled=0 RETURNING student_id",
        &[json!(digest), json!(address)],
    )
    .await
}

pub(crate) async fn discard(db: &Db, digest: &str) -> Result<()> {
    db.run(
        "DELETE FROM student_password_resets WHERE token_hash=?",
        &[json!(digest)],
    )
    .await
}

pub(crate) fn password(
    db: &Db,
    encoded: &str,
    student: &str,
) -> Result<D1PreparedStatement> {
    db.sql(
        "UPDATE student_users SET password_hash=? WHERE id=?",
        &[json!(encoded), json!(student)],
    )
}
