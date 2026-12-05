use serde::{Deserialize, Serialize};
use worker::{D1Database, Error, Result};

use super::push::Push;

#[derive(Deserialize, Serialize)]
#[serde(rename_all = "camelCase")]
pub(super) struct Applied {
    pub collection: String,
    pub record_id: String,
    pub version: u64,
    pub server_updated_at: String,
}

pub(super) async fn write(
    db: &D1Database,
    batch: &Push,
    time: &str,
) -> Result<Vec<Applied>> {
    let records = serde_json::to_string(&batch.records)
        .map_err(|_| Error::RustError("invalid sync envelope".into()))?;
    let changes = db.batch(vec![
        db.prepare(UPSERT).bind(&[
            batch.vault_id.clone().into(), records.into(), time.into(),
            batch.device_id.clone().into(),
        ])?,
        db.prepare("UPDATE vault_devices SET last_seen_at=? WHERE vault_id=? AND device_id=?")
            .bind(&[time.into(), batch.vault_id.clone().into(), batch.device_id.clone().into()])?,
        db.prepare("UPDATE vaults SET last_seen_at=? WHERE id=? AND deleted_at IS NULL")
            .bind(&[time.into(), batch.vault_id.clone().into()])?,
    ]).await?;

    match changes.first() {
        Some(changes) => changes.results(),
        None => Ok(Vec::new()),
    }
}

pub(super) async fn member(db: &D1Database, id: &str, device: &str) -> Result<bool> {
    Ok(db
        .prepare(
            "SELECT d.device_id FROM vault_devices d JOIN vaults v ON v.id=d.vault_id
       WHERE v.id=? AND d.device_id=? AND v.deleted_at IS NULL",
        )
        .bind(&[id.into(), device.into()])?
        .first::<String>(Some("device_id"))
        .await?
        .is_some())
}

const UPSERT: &str =
    "WITH clock AS MATERIALIZED (
       SELECT CASE WHEN latest>=?3 THEN strftime('%Y-%m-%dT%H:%M:%fZ',latest,'+0.001 seconds')
                   ELSE ?3 END AS moment
       FROM (SELECT max(server_updated_at) AS latest FROM vault_records WHERE vault_id=?1)
     )
     INSERT INTO vault_records(vault_id,collection,record_id,device_id,version,
       updated_at,deleted_at,iv,ciphertext,server_updated_at)
     SELECT ?1,value->>'collection',value->>'recordId',value->>'deviceId',value->>'version',
       value->>'updatedAt',value->>'deletedAt',value->>'iv',value->>'ciphertext',clock.moment
     FROM json_each(?2) CROSS JOIN clock
     WHERE EXISTS(SELECT 1 FROM vault_devices d JOIN vaults v ON v.id=d.vault_id
       WHERE v.id=?1 AND d.device_id=?4 AND v.deleted_at IS NULL)
     ON CONFLICT(vault_id,collection,record_id) DO UPDATE SET
       device_id=excluded.device_id,version=excluded.version,updated_at=excluded.updated_at,
       deleted_at=excluded.deleted_at,iv=excluded.iv,ciphertext=excluded.ciphertext,
       server_updated_at=excluded.server_updated_at
     WHERE excluded.version>vault_records.version AND vault_records.version=coalesce(
       (SELECT value->>'baseVersion' FROM json_each(?2)
          WHERE value->>'collection'=excluded.collection AND value->>'recordId'=excluded.record_id),
       excluded.version-1)
     RETURNING collection,record_id AS recordId,version,server_updated_at AS serverUpdatedAt";
