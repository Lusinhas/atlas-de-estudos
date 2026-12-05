use serde_json::json;

use crate::features::student::session::Identity;
use crate::platform::store::Db;
use crate::transport::response::{Failure, Result};

use super::{attempt, verify};

pub(in crate::features::factors) const CLAIM_TICK: &str =
    "UPDATE student_totp SET last_tick=? WHERE student_id=? AND encrypted_secret=?
         AND last_tick<? RETURNING student_id";

pub(in crate::features::factors) async fn login(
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
            &[
                json!(tick),
                json!(student.id),
                json!(encrypted),
                json!(tick),
            ],
        )
        .await?;

    used.map(|_| ()).ok_or_else(Failure::denied)
}
