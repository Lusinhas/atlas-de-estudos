use serde_json::{Value, json};
use std::collections::BTreeMap;
use worker::D1PreparedStatement;

use crate::queries::editor::content::lesson::{CREATE, RENAME, keys, update};
use crate::services::editor::content::check;
use atlas_infrastructure::data::store::Db;
use atlas_interface::response::Result;

pub(crate) fn append(
    db: &Db,
    batch: &mut Vec<D1PreparedStatement>,
    values: &BTreeMap<String, Value>,
    data: &Value,
    previous: Option<&Value>,
) -> Result<()> {
    if let Some(record) = previous {
        rename(db, batch, values, record)?;
    }

    let Some(check) = data.get("check") else {
        return Ok(());
    };

    check::validate(check)?;

    if previous.is_some_and(|record| &record["check"] == check) {
        return Ok(());
    }

    let keys = keys(values, previous);

    if check.is_null() {
        batch.push(db.sql(&update("json_remove(document, '$.check')"), &keys)?);
        return Ok(());
    }

    let bindings = [keys[0].clone(), keys[1].clone(), json!(check.to_string())];

    batch.push(db.sql(
        &update("json_set(document, '$.check', json(?3))"),
        &bindings,
    )?);
    batch.push(db.sql(CREATE, &bindings)?);
    Ok(())
}

fn rename(
    db: &Db,
    batch: &mut Vec<D1PreparedStatement>,
    values: &BTreeMap<String, Value>,
    record: &Value,
) -> Result<()> {
    let Some(slug) = values.get("slug").filter(|slug| *slug != &record["slug"]) else {
        return Ok(());
    };
    let [source, _] = keys(values, Some(record));
    let args = [
        record["slug"].clone(),
        slug.clone(),
        source,
        record["id"].clone(),
    ];

    batch.push(db.sql(RENAME, &args)?);

    Ok(())
}
