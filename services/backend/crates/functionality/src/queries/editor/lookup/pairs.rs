use serde_json::{Value, json};
use std::collections::BTreeMap;

use atlas_infrastructure::queries::Db;
use atlas_interface::models::Result;

pub async fn pairs(db: &Db, sql: &str, list: Value) -> Result<BTreeMap<String, Value>> {
    if list.as_array().is_none_or(Vec::is_empty) {
        return Ok(BTreeMap::new());
    }

    let rows = db.rows(sql, &[json!(list.to_string())]).await?;

    Ok(rows
        .into_iter()
        .filter_map(|row| Some((row["key"].as_str()?.to_owned(), row["value"].clone())))
        .collect())
}
