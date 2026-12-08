use serde_json::{Value, json};

use crate::accounts::student::session::Identity;
use atlas_infrastructure::data::store::Db;
use atlas_interface::response::{Failure, Result};

pub(super) const CLAIM_CHALLENGE: &str = "DELETE FROM student_mfa_challenges
         WHERE token_hash=? AND student_id=? AND purpose=? AND origin=?
         AND expires_at>unixepoch() RETURNING payload";

pub(in crate::accounts::factors) async fn save(
    db: &Db,
    student: &Identity,
    purpose: &str,
    origin: &str,
    payload: Value,
) -> Result<()> {
    db.run(
        "INSERT INTO student_mfa_challenges
         (token_hash,student_id,purpose,origin,payload,expires_at)
         VALUES (?,?,?,?,?,unixepoch()+300)
         ON CONFLICT(token_hash,purpose) DO UPDATE SET
         origin=excluded.origin,payload=excluded.payload,expires_at=excluded.expires_at",
        &[json!(student.token_hash), json!(student.id), json!(purpose),
            json!(origin), payload],
    ).await
}

pub(in crate::accounts::factors) async fn consume(
    db: &Db,
    student: &Identity,
    purpose: &str,
    origin: &str,
) -> Result<Value> {
    let row = db
        .one(
            CLAIM_CHALLENGE,
            &[
                json!(student.token_hash),
                json!(student.id),
                json!(purpose),
                json!(origin),
            ],
        )
        .await?
        .ok_or_else(Failure::denied)?;

    serde_json::from_str(row["payload"].as_str().ok_or_else(Failure::denied)?)
        .map_err(|_| Failure::denied())
}
