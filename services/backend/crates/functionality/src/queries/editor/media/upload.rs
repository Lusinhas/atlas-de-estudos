use serde_json::{Value, json};
use worker::D1PreparedStatement;

use atlas_infrastructure::data::store::Db;
use atlas_interface::response::Result;

pub(crate) fn register(
    db: &Db,
    asset: &[Value; 6],
    location: &str,
) -> Result<[D1PreparedStatement; 3]> {
    let save = db.sql(
        "INSERT INTO assets
        (id,key,object_key,alt,mime,bytes,bucket,created_at)
        VALUES (?,?,?,?,?,?,'MEDIA',strftime('%Y-%m-%dT%H:%M:%fZ','now'))",
        asset,
    )?;
    let release = db.sql(
        "DELETE FROM asset_uploads WHERE location=?",
        &[json!(location)],
    )?;
    let claim = db.guard(
        "SELECT 1 FROM asset_uploads WHERE location=? AND abandoned=0",
        &[json!(location)],
    )?;

    Ok([claim, save, release])
}
