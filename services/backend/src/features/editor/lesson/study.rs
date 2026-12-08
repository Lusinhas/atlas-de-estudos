use serde_json::{Value, json};
use std::collections::BTreeMap;
use worker::D1PreparedStatement;

use super::check;
use crate::platform::store::Db;
use crate::transport::response::Result;

const MATCH: &str = "
    SELECT source_key
    FROM lesson_studies
    WHERE source_key IN (?1, ?2)
    ORDER BY source_key IS NOT ?1
    LIMIT 1
";

pub(crate) const CREATE: &str = "
    INSERT INTO lesson_studies (source_key, document)
    SELECT coalesce(nullif(?1, ''), ?2), json_object('check', json(?3))
    WHERE NOT EXISTS (
        SELECT 1
        FROM lesson_studies
        WHERE source_key IN (?1, ?2)
    )
";

pub(crate) const RENAME: &str = "
    UPDATE lesson_studies
    SET source_key = ?2
    WHERE source_key = ?1
        AND ?1 <> ?2
        AND NOT EXISTS (SELECT 1 FROM lesson_studies WHERE source_key IN (?2, ?3))
        AND NOT EXISTS (
            SELECT 1 FROM lessons WHERE id <> ?4 AND ?1 IN (slug, source_key)
        )
";

pub(crate) const FORGET: &str = "
    DELETE FROM lesson_studies
    WHERE source_key IN (?1, ?2)
        AND NOT EXISTS (
            SELECT 1
            FROM lessons
            WHERE id <> ?3 AND lesson_studies.source_key IN (slug, source_key)
        )
";

pub(in crate::features::editor) fn forget(
    db: &Db,
    lesson: &Value,
) -> Result<D1PreparedStatement> {
    let [source, slug] = keys(&BTreeMap::new(), Some(lesson));

    db.sql(FORGET, &[source, slug, lesson["id"].clone()])
}

pub(in crate::features::editor) async fn read(
    db: &Db,
    lesson: &Value,
) -> Result<Value> {
    let row = db
        .one(&found(), &keys(&BTreeMap::new(), Some(lesson)))
        .await?;
    let text = row.as_ref().and_then(|row| row["found"].as_str());

    Ok(text
        .and_then(|text| serde_json::from_str(text).ok())
        .unwrap_or(Value::Null))
}

pub(in crate::features::editor) fn append(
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

pub(crate) fn found() -> String {
    format!(
        "SELECT CASE WHEN json_valid(document) THEN json_extract(document, '$.check')
         END AS found
         FROM lesson_studies
         WHERE source_key = ({MATCH})"
    )
}

pub(crate) fn update(document: &str) -> String {
    format!(
        "UPDATE lesson_studies SET document = {document} WHERE source_key = ({MATCH})"
    )
}

pub(crate) fn keys(
    values: &BTreeMap<String, Value>,
    previous: Option<&Value>,
) -> [Value; 2] {
    let pick = |column: &str, field: &str| {
        values
            .get(column)
            .cloned()
            .or_else(|| previous.map(|record| record[field].clone()))
            .unwrap_or(Value::Null)
    };

    [pick("source_key", "sourceKey"), pick("slug", "slug")]
}
