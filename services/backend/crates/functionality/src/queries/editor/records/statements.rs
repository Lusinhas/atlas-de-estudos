use serde_json::{Value, json};
use std::collections::BTreeMap;
use worker::D1PreparedStatement;

use crate::models::editor::records::Section;
use atlas_infrastructure::data::store::Db;
use atlas_interface::response::Result;

pub(crate) fn update(
    db: &Db,
    section: Section,
    id: &str,
    values: &BTreeMap<String, Value>,
) -> Result<D1PreparedStatement> {
    let assignments = values
        .keys()
        .map(|name| format!("{name}=?"))
        .collect::<Vec<_>>()
        .join(", ");
    let sql = format!("UPDATE {} SET {assignments} WHERE id=?", section.table);

    let mut bindings: Vec<_> = values.values().cloned().collect();

    bindings.push(json!(id));

    db.sql(&sql, &bindings)
}

pub(crate) fn insert(
    db: &Db,
    section: Section,
    id: &str,
    values: &BTreeMap<String, Value>,
) -> Result<D1PreparedStatement> {
    let mut values = values.clone();

    values.insert("id".to_owned(), json!(id));

    let columns = values.keys().cloned().collect::<Vec<_>>().join(", ");
    let placeholders = vec!["?"; values.len()].join(", ");
    let sql = format!(
        "INSERT INTO {} ({columns},created_at)
         VALUES ({placeholders},strftime('%Y-%m-%dT%H:%M:%fZ','now'))",
        section.table
    );

    db.sql(&sql, &values.into_values().collect::<Vec<_>>())
}

pub(crate) fn erase(
    db: &Db,
    section: Section,
    id: &str,
) -> Result<[D1PreparedStatement; 2]> {
    Ok([
        db.sql(
            &format!("DELETE FROM {} WHERE id=?", section.table),
            &[json!(id)],
        )?,
        db.sql(
            "DELETE FROM editorial_revisions WHERE resource=? AND id=?",
            &[json!(section.name), json!(id)],
        )?,
    ])
}

pub(crate) fn hints(db: &Db, hints: &[Value], id: &str) -> Result<D1PreparedStatement> {
    db.sql(
        "UPDATE questions SET metadata=json_set(metadata,
        '$.hints',json(?)) WHERE id=?",
        &[json!(hints), json!(id)],
    )
}
