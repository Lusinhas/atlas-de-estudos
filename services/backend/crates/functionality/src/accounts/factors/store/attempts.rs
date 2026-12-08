use serde_json::json;

use atlas_infrastructure::data::store::Db;
use atlas_interface::response::{Failure, Result};

pub(super) const COUNT_ATTEMPT: &str =
    "INSERT INTO student_mfa_attempts(student_id,window,attempts)
             VALUES (?,unixepoch()/600,1) ON CONFLICT(student_id) DO UPDATE SET
             attempts=CASE WHEN window=excluded.window THEN attempts+1 ELSE 1 END,
             window=excluded.window WHERE window<>excluded.window OR attempts<8
             RETURNING attempts";

pub(in crate::accounts::factors) async fn attempt(
    db: &Db,
    student_id: &str,
) -> Result<()> {
    let row = db.one(COUNT_ATTEMPT, &[json!(student_id)]).await?;

    row.map(|_| ()).ok_or(Failure(
        429,
        "MFA_LIMIT",
        "Aguarde alguns minutos e tente novamente.",
    ))
}
