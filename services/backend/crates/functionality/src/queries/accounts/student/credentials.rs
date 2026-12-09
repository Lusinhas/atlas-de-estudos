use serde_json::{Value, json};

use crate::services::accounts::password;
use atlas_infrastructure::data::store::Db;
use atlas_interface::response::{Failure, Result};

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
