use serde_json::{Value, json};

use atlas_infrastructure::queries::Db;
use atlas_interface::models::Result;

pub(crate) struct Registration<'a> {
    pub(crate) id: &'a str,
    pub(crate) address: &'a str,
    pub(crate) password: &'a str,
    pub(crate) ready: bool,
    pub(crate) registration: Option<bool>,
    pub(crate) verification: Option<bool>,
}

pub(crate) async fn register(
    db: &Db,
    entry: &Registration<'_>,
) -> Result<Option<Value>> {
    db.one(
        "INSERT INTO student_users(id,email,password_hash,role)
        SELECT ?1,?2,?3,'student' FROM student_settings
         WHERE id=1 AND coalesce(?5,registration_open)=1
           AND (coalesce(?6,email_verification_required)=0 OR ?4=1)
         ON CONFLICT(email) DO NOTHING RETURNING id",
        &[
            json!(entry.id),
            json!(entry.address),
            json!(entry.password),
            json!(entry.ready),
            json!(entry.registration),
            json!(entry.verification),
        ],
    )
    .await
}

pub(crate) async fn verify(db: &Db, digest: &str) -> Result<Option<Value>> {
    db.one(
        "UPDATE student_users SET email_verified=1
        WHERE disabled=0 AND email_verified=0 AND id=(
            SELECT student_id FROM student_verifications
            WHERE token_hash=? AND expires_at>unixepoch()
        ) RETURNING id",
        &[json!(digest)],
    )
    .await
}
