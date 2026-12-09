use serde_json::{Value, json};

use atlas_infrastructure::data::store::Db;
use atlas_interface::response::{Failure, Result};

use crate::services::accounts::recovery::Origin;
use crate::services::accounts::{ceremony, passkey};

pub(crate) async fn options(
    db: &Db,
    origin: &Origin,
    digest: &str,
    student: &str,
) -> Result<Value> {
    let credentials = passkey::credentials(db, student).await?;
    if credentials.is_empty() {
        return Err(Failure::denied());
    }

    let options = ceremony::authentication(origin, credentials);
    let saved = db.one(
        "INSERT INTO student_reset_passkeys(token_hash,student_id,origin,challenge,expires_at)
         SELECT token_hash,student_id,?3,?4,min(expires_at,unixepoch()+300)
         FROM student_password_resets WHERE token_hash=?1 AND student_id=?2
         AND expires_at>unixepoch()
         AND NOT EXISTS(SELECT 1 FROM student_totp WHERE student_id=?2)
         AND EXISTS(SELECT 1 FROM student_passkeys WHERE student_id=?2)
         ON CONFLICT(token_hash) DO UPDATE SET origin=excluded.origin,
         challenge=excluded.challenge,expires_at=excluded.expires_at
         RETURNING token_hash",
        &[json!(digest), json!(student), json!(origin.value), options["challenge"].clone()],
    ).await?;
    saved.ok_or_else(Failure::denied)?;

    Ok(options)
}

pub(crate) const PROOF: &str = "SELECT challenge FROM student_reset_passkeys
     WHERE token_hash=?1 AND student_id=?2 AND origin=?3 AND expires_at>unixepoch()";
