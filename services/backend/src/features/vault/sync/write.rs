use serde_json::{Value, json};
use worker::D1PreparedStatement;

use super::record::FIELDS;
use crate::platform::store::Db;
use crate::transport::response::Result;

const SAVE: &str = "
    INSERT INTO vault_records (
        vault_id, collection, record_id, device_id, ciphertext, iv,
        version, updated_at, deleted_at, server_updated_at
    )
    SELECT ?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9,
        max(strftime('%Y-%m-%dT%H:%M:%fZ', 'now'), coalesce((
            SELECT strftime('%Y-%m-%dT%H:%M:%fZ', max(server_updated_at),
                            '+0.001 seconds')
            FROM vault_records
            WHERE vault_id = ?1
        ), ''))
    WHERE EXISTS (
        SELECT 1 FROM vault_devices d
        JOIN vaults v ON v.id = d.vault_id
        WHERE d.vault_id = ?1 AND d.device_id = ?4 AND v.deleted_at IS NULL
    ) AND (?10 = 0 OR EXISTS (
        SELECT 1 FROM vault_records
        WHERE vault_id = ?1 AND collection = ?2 AND record_id = ?3
    ))
    ON CONFLICT(vault_id, collection, record_id) DO UPDATE SET
        ciphertext = excluded.ciphertext,
        iv = excluded.iv,
        version = excluded.version,
        device_id = excluded.device_id,
        updated_at = excluded.updated_at,
        deleted_at = excluded.deleted_at,
        server_updated_at = excluded.server_updated_at
    WHERE vault_records.version = ?10 AND excluded.version > vault_records.version
";

pub fn statements(
    db: &Db,
    id: &str,
    record: &Value,
) -> Result<[D1PreparedStatement; 2]> {
    let base_version = record["baseVersion"].as_u64().unwrap_or_else(|| {
        record["version"].as_u64().expect("validated sync version") - 1
    });
    let args = [
        json!(id),
        record["collection"].clone(),
        record["recordId"].clone(),
        record["deviceId"].clone(),
        record["ciphertext"].clone(),
        record["iv"].clone(),
        record["version"].clone(),
        record["updatedAt"].clone(),
        record["deletedAt"].clone(),
        json!(base_version),
    ];
    let query = format!(
        "SELECT {FIELDS}
         FROM vault_records
         WHERE vault_id = ? AND collection = ? AND record_id = ?"
    );

    Ok([db.sql(SAVE, &args)?, db.sql(&query, &args[..3])?])
}
