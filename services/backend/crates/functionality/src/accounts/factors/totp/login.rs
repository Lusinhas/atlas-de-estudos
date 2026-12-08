use serde_json::json;

use crate::accounts::student::session::Identity;
use atlas_infrastructure::data::store::Db;
use atlas_interface::response::{Failure, Result};

use super::{attempt, verify};

pub(in crate::accounts::factors) const CLAIM_TICK: &str =
    "UPDATE student_totp SET last_tick=?1 WHERE student_id=?2 AND encrypted_secret=?3
         AND last_tick<?1 AND abs(unixepoch()/30-?1)<=1 RETURNING student_id";

pub(in crate::accounts::factors) async fn login(
    env: &worker::Env,
    db: &Db,
    student: &Identity,
    code: &str,
) -> Result<()> {
    attempt(db, &student.id).await?;
    let row = db
        .one(
            "SELECT encrypted_secret FROM student_totp WHERE student_id=?",
            &[json!(student.id)],
        )
        .await?
        .ok_or_else(Failure::denied)?;
    let encrypted = row["encrypted_secret"]
        .as_str()
        .ok_or_else(Failure::denied)?;
    let tick = verify(env, db, &student.id, encrypted, code).await?;

    let used = db
        .one(
            CLAIM_TICK,
            &[json!(tick), json!(student.id), json!(encrypted)],
        )
        .await?;

    used.map(|_| ()).ok_or_else(Failure::denied)
}
