use serde_json::{Value, json};
use sha2::{Digest, Sha256};
use worker::{D1PreparedStatement, Env};

use crate::editor::archive::format::Table;
use crate::editor::archive::restore::upsert;
use crate::editor::media::public_key;
use crate::editor::media::reserve;
use atlas_infrastructure::data::store::Db;
use atlas_interface::request::field;
use atlas_interface::response::{Failure, Result};

pub async fn stage(
    env: &Env,
    db: &Db,
    table: Table,
    row: &Value,
    bytes: Vec<u8>,
) -> Result<Vec<D1PreparedStatement>> {
    let key = public_key(field(row, "key", 512)?)?;

    if row["bytes"].as_u64() != Some(bytes.len() as u64) {
        return Err(Failure::input());
    }

    let physical = reserve(db, key).await?;
    let digest = Sha256::digest(&bytes).to_vec();
    env.bucket("MEDIA")?
        .put(&physical, bytes)
        .sha256(digest)
        .execute()
        .await?;

    let mut writes = vec![db.guard(
        "SELECT 1 FROM asset_uploads WHERE location=?
        AND abandoned=0",
        &[json!(physical)],
    )?];

    if let Some(old) = db
        .one(
            "SELECT key,coalesce(object_key,key) AS physical FROM assets WHERE id=?",
            &[row["id"].clone()],
        )
        .await?
    {
        writes.push(db.guard(
            "SELECT id FROM assets WHERE id=? AND
            coalesce(object_key,key)=?",
            &[row["id"].clone(), old["physical"].clone()],
        )?);
        writes.push(db.sql(
            "INSERT INTO asset_uploads(location,key,abandoned,next_check_at)
            VALUES (?,?,1,unixepoch()*1000) ON CONFLICT(location)
            DO UPDATE SET abandoned=1,next_check_at=excluded.next_check_at",
            &[old["physical"].clone(), old["key"].clone()],
        )?);
    } else {
        writes.push(db.guard(
            "SELECT 1 WHERE NOT EXISTS (SELECT id FROM assets WHERE id=?)",
            &[row["id"].clone()],
        )?);
    }

    writes.extend(upsert(db, table, row, Some(&physical))?);
    writes.push(db.sql(
        "DELETE FROM asset_uploads WHERE location=?",
        &[json!(physical)],
    )?);

    Ok(writes)
}
