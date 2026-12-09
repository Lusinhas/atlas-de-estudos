use serde_json::{Value, json};

use crate::services::accounts::password as credentials;
use atlas_infrastructure::data::store::Db;
use atlas_interface::response::{Failure, Result};

pub(crate) async fn account(db: &Db, username: &str, password: &str) -> Result<Value> {
    let user = db
        .one(
            "SELECT id,username,password_hash FROM admin_users
        WHERE username=? COLLATE NOCASE AND disabled=0",
            &[json!(username)],
        )
        .await?;

    let Some(user) = user else {
        credentials::dummy(password);

        return Err(Failure::denied());
    };

    if !credentials::verify(password, user["password_hash"].as_str().unwrap_or("")) {
        return Err(Failure::denied());
    }

    Ok(user)
}
