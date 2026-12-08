use serde_json::{Value, json};
use worker::D1PreparedStatement;

use crate::models::editor::archive::Table;
use crate::queries::editor::archive::restore::upsert;
use atlas_infrastructure::data::store::Db;
use atlas_interface::response::Result;

pub(crate) async fn staging(
    db: &Db,
    table: Table,
    row: &Value,
    physical: &str,
) -> Result<Vec<D1PreparedStatement>> {
    let mut writes = vec![db.guard(
        "SELECT 1 FROM asset_uploads WHERE location=?
        AND abandoned=0",
        &[json!(physical)],
    )?];

    writes.extend(replaced(db, row).await?);
    writes.extend(upsert(db, table, row, Some(physical))?);
    writes.push(db.sql(
        "DELETE FROM asset_uploads WHERE location=?",
        &[json!(physical)],
    )?);

    Ok(writes)
}

async fn replaced(db: &Db, row: &Value) -> Result<Vec<D1PreparedStatement>> {
    let Some(old) = db
        .one(
            "SELECT key,coalesce(object_key,key) AS physical FROM assets WHERE id=?",
            &[row["id"].clone()],
        )
        .await?
    else {
        return Ok(vec![db.guard(
            "SELECT 1 WHERE NOT EXISTS (SELECT id FROM assets WHERE id=?)",
            &[row["id"].clone()],
        )?]);
    };

    Ok(vec![
        db.guard(
            "SELECT id FROM assets WHERE id=? AND
            coalesce(object_key,key)=?",
            &[row["id"].clone(), old["physical"].clone()],
        )?,
        db.sql(
            "INSERT INTO asset_uploads(location,key,abandoned,next_check_at)
            VALUES (?,?,1,unixepoch()*1000) ON CONFLICT(location)
            DO UPDATE SET abandoned=1,next_check_at=excluded.next_check_at",
            &[old["physical"].clone(), old["key"].clone()],
        )?,
    ])
}
