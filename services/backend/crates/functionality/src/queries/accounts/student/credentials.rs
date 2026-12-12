use serde_json::{Value, json};

use crate::services::accounts::password;
use atlas_infrastructure::queries::Db;
use atlas_interface::models::{Failure, Result};

pub(crate) async fn account(db: &Db, address: &str, guess: &str) -> Result<Value> {
    let user = db
        .one(
            "SELECT id,email,username,role,password_hash,email_verified,disabled
             FROM student_users WHERE email=?",
            &[json!(address)],
        )
        .await?;

    let Some(user) = user else {
        password::dummy(guess);

        return Err(Failure::denied());
    };

    let hash = user["password_hash"].as_str().unwrap_or_default();

    if !password::verify(guess, hash) || user["disabled"] != 0 {
        return Err(Failure::denied());
    }

    Ok(user)
}

pub(crate) async fn end(db: &Db, token: &str) -> Result<Option<Value>> {
    db.one(
        "DELETE FROM student_sessions WHERE token_hash=? RETURNING student_id",
        &[json!(token)],
    )
    .await
}
