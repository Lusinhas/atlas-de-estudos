use serde_json::json;
use worker::{D1PreparedStatement, Env};

use crate::platform::store::Db;
use crate::transport::response::{Failure, Result};

use super::super::{
    store::attempt,
    totp::{CLAIM_TICK, valid_input, verify},
};

pub(crate) async fn proof(
    env: &Env,
    db: &Db,
    student: &str,
    code: &str,
) -> Result<[D1PreparedStatement; 2]> {
    if !valid_input(code) {
        return Err(Failure::input());
    }

    attempt(db, student).await?;

    let row = db
        .one(
            "SELECT encrypted_secret FROM student_totp WHERE student_id=?",
            &[json!(student)],
        )
        .await?
        .ok_or_else(Failure::denied)?;
    let encrypted = row["encrypted_secret"]
        .as_str()
        .ok_or_else(Failure::denied)?;
    let tick = verify(env, db, student, encrypted, code).await?;

    let guard = db.guard(
        "SELECT 1 FROM student_totp WHERE student_id=?1 AND encrypted_secret=?2
         AND last_tick<?3 AND abs(unixepoch()/30-?3)<=1",
        &[json!(student), json!(encrypted), json!(tick)],
    )?;
    let claim = db.sql(
        CLAIM_TICK,
        &[json!(tick), json!(student), json!(encrypted), json!(tick)],
    )?;

    Ok([guard, claim])
}
