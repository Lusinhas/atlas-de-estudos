use serde_json::Value;
use std::collections::BTreeMap;
use worker::D1PreparedStatement;

use atlas_infrastructure::data::store::Db;
use atlas_interface::response::Result;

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

pub(crate) fn forget(db: &Db, lesson: &Value) -> Result<D1PreparedStatement> {
    let [source, slug] = keys(&BTreeMap::new(), Some(lesson));

    db.sql(FORGET, &[source, slug, lesson["id"].clone()])
}

pub(crate) async fn read(db: &Db, lesson: &Value) -> Result<Value> {
    let row = db
        .one(&found(), &keys(&BTreeMap::new(), Some(lesson)))
        .await?;
    let text = row.as_ref().and_then(|row| row["found"].as_str());

    Ok(text
        .and_then(|text| serde_json::from_str(text).ok())
        .unwrap_or(Value::Null))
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
