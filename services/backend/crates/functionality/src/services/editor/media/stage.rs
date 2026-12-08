use serde_json::Value;
use sha2::{Digest, Sha256};
use worker::{D1PreparedStatement, Env};

use super::source::public_key;
use crate::models::editor::archive::Table;
use crate::queries::editor::media::{journal::reserve, staging::staging};
use atlas_infrastructure::data::store::Db;
use atlas_interface::request::field;
use atlas_interface::response::{Failure, Result};

pub(crate) async fn stage(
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

    staging(db, table, row, &physical).await
}
