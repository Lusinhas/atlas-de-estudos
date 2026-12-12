use serde_json::{Value, json};
use worker::D1PreparedStatement;

use atlas_infrastructure::queries::Db;
use atlas_interface::models::{Failure, Result};

pub(crate) async fn owner(db: &Db, id: &Value) -> Result<Value> {
    db.one(
        "SELECT id,username,password_hash FROM admin_users WHERE id=?",
        std::slice::from_ref(id),
    )
    .await?
    .ok_or_else(Failure::denied)
}

pub(crate) fn close(db: &Db, session: &str) -> Result<D1PreparedStatement> {
    db.sql(
        "UPDATE admin_sessions SET revoked_at=strftime('%Y-%m-%dT%H:%M:%fZ','now')
            WHERE id=?",
        &[json!(session)],
    )
}
