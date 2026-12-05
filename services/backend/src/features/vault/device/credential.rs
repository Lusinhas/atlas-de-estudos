use crate::platform::crypto::{equal, hash};
use crate::platform::http::request::{header, identifier};
use crate::platform::http::response::{Failure, Result};
use crate::platform::store::Db;
use axum::http::HeaderMap;
use serde_json::json;

pub async fn access(db: &Db, headers: &HeaderMap, id: &str) -> Result<()> {
    identifier(id)?;

    let token = header(headers, "authorization")
        .strip_prefix("Bearer ")
        .filter(|s| !s.is_empty() && s.len() <= 4096)
        .ok_or_else(Failure::denied)?;
    let row = db
        .one(
            "SELECT auth_hash,deleted_at FROM vaults WHERE id=?",
            &[json!(id)],
        )
        .await?
        .ok_or_else(Failure::denied)?;

    if !equal(
        &hash(token.as_bytes()),
        row["auth_hash"].as_str().unwrap_or(""),
    ) {
        return Err(Failure::denied());
    }

    if !row["deleted_at"].is_null() {
        return Err(Failure(410, "VAULT_GONE", "Este cofre foi excluído."));
    }

    Ok(())
}
