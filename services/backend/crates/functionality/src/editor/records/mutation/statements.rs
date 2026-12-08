use serde_json::{Value, json};
use std::collections::BTreeMap;
use worker::D1PreparedStatement;

use crate::editor::{
    content::{
        curriculum::{self, Change},
        fields::{self, Section},
        lesson, question,
    },
    records::{query::review, relations},
};
use atlas_infrastructure::data::store::Db;
use atlas_interface::response::Result;

pub(super) async fn prepare(
    db: &Db,
    section: Section,
    id: &str,
    data: &Value,
    previous: Option<&Value>,
) -> Result<Vec<D1PreparedStatement>> {
    let mut values = fields::values(section, data, previous)?;
    review::transcription(section.name, data, previous, &mut values)?;

    let mut batch = relations::check_links(db, &values)?;
    let change = Change {
        section,
        id,
        values: &values,
        previous,
    };

    batch.extend(curriculum::rules(db, &change).await?);

    if let Some(record) = previous {
        batch.push(review::guard(db, section.name, id, record, data)?);

        if !values.is_empty() {
            batch.push(update(db, section, id, &values)?);
        }
    } else {
        batch.push(insert(db, section, id, &values)?);
    }

    match section.name {
        "questions" => question::append(db, &mut batch, id, data, previous)?,
        "lessons" => lesson::append(db, &mut batch, &values, data, previous)?,
        _ => {}
    }

    batch.push(review::bump(db, section.name, id)?);

    Ok(batch)
}

fn update(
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

fn insert(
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
