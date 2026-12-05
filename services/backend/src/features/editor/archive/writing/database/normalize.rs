use std::collections::{BTreeMap, HashSet};

use serde::Deserialize;
use serde_json::{Map, Value};
use worker::D1Database;

use super::super::super::format::{Section, camel};
use super::restore::Rejected;

pub(super) async fn columns(
    db: &D1Database,
    section: Section,
) -> Result<HashSet<String>, Rejected> {
    let rows = db
        .prepare(format!("PRAGMA table_info({})", section.table))
        .all()
        .await
        .map_err(|_| Rejected::Conflict)?
        .results::<Column>()
        .map_err(|_| Rejected::Conflict)?;

    Ok(rows.into_iter().map(|column| column.name).collect())
}

#[derive(Deserialize)]
struct Column {
    name: String,
}

pub(super) fn normalize(
    section: Section,
    rows: Vec<Map<String, Value>>,
    fields: &HashSet<String>,
    now: &str,
) -> Result<BTreeMap<Vec<String>, Vec<Value>>, Rejected> {
    let mut groups: BTreeMap<_, Vec<_>> = BTreeMap::new();
    for row in rows {
        let mut normalized = Map::new();
        for column in fields {
            if let Some(value) = row.get(column).or_else(|| row.get(&camel(column))) {
                normalized.insert(column.clone(), value.clone());
            }
        }

        if section.name == "institutions" && !normalized.contains_key("id") {
            normalized
                .insert("id".into(), Value::String(uuid::Uuid::new_v4().to_string()));
        }
        if fields.contains("created_at") && !normalized.contains_key("created_at") {
            normalized.insert("created_at".into(), Value::String(now.to_owned()));
        }
        if section.key.iter().any(|key| {
            normalized
                .get(*key)
                .and_then(Value::as_str)
                .is_none_or(str::is_empty)
        }) {
            return Err(Rejected::Invalid);
        }

        let mut columns = normalized.keys().cloned().collect::<Vec<_>>();
        columns.sort();
        groups
            .entry(columns)
            .or_default()
            .push(Value::Object(normalized));
    }
    Ok(groups)
}
