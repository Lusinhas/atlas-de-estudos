use serde::{Deserialize, Serialize};
use serde_json::json;
use worker::{D1Database, Response, Result};

use crate::features::vault::identity::Vault;

#[derive(Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub(super) struct Installed {
    id: String,
    name: String,
    platform: Option<String>,
    created_at: String,
    last_seen_at: String,
}

pub async fn status(db: &D1Database, vault: Vault) -> Result<Response> {
    let devices = db.prepare(
        "SELECT device_id AS id,name,platform,created_at AS createdAt,last_seen_at AS lastSeenAt
         FROM vault_devices WHERE vault_id=? ORDER BY last_seen_at DESC,device_id",
    ).bind(&[vault.id.clone().into()])?.all().await?.results::<Installed>()?;
    let last = db
        .prepare(
            "SELECT server_updated_at FROM vault_records WHERE vault_id=?
         ORDER BY server_updated_at DESC LIMIT 1",
        )
        .bind(&[vault.id.clone().into()])?
        .first::<String>(Some("server_updated_at"))
        .await?;

    Response::from_json(&json!({
        "vaultId": vault.id, "createdAt": vault.created_at, "deletedAt": vault.deleted_at,
        "lastSeenAt": vault.last_seen_at, "lastSyncAt": last, "devices": devices,
    }))
}
