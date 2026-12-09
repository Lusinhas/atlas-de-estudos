use serde_json::json;
use worker::{D1PreparedStatement, Env};

use atlas_infrastructure::data::store::Db;
use atlas_interface::response::{Failure, Result};

use crate::{
    queries::accounts::factors::attempt,
    services::accounts::totp::{CLAIM_TICK, valid_input, verify},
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

    let claim = db.sql(CLAIM_TICK, &[json!(tick), json!(student), json!(encrypted)])?;

    Ok([claim, db.guard("SELECT 1 WHERE changes()=1", &[])?])
}
