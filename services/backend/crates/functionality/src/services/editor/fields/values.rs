use serde_json::{Value, json};
use std::collections::BTreeMap;

use super::{camel, columns, flatten};
use crate::models::editor::records::Section;
use atlas_interface::response::{Failure, Result};

pub fn values(
    s: Section,
    data: &Value,
    old: Option<&Value>,
) -> Result<BTreeMap<String, Value>> {
    let obj = data.as_object().ok_or_else(Failure::input)?;
    let mut map = BTreeMap::new();

    for column in s.columns.split_whitespace() {
        if let Some(value) = obj.get(&camel(column)) {
            columns::validate(column, value, s)?;
            map.insert(column.to_string(), stored(column, value));
        }
    }

    if old.is_none() {
        complete(s, &mut map)?;
    }

    derive(&mut map);
    Ok(map)
}

fn complete(s: Section, map: &mut BTreeMap<String, Value>) -> Result<()> {
    if s.required
        .split_whitespace()
        .any(|column| !map.contains_key(column))
    {
        return Err(Failure::input());
    }

    for (column, default) in [("metadata", json!({})), ("context", json!([]))] {
        if s.columns.split_whitespace().any(|c| c == column) {
            map.entry(column.to_string()).or_insert(default);
        }
    }

    Ok(())
}

fn derive(map: &mut BTreeMap<String, Value>) {
    for (source, target) in
        [("statement", "statement_text"), ("content", "search_text")]
    {
        if let Some(text) = map.get(source).map(flatten) {
            map.insert(target.into(), json!(text));
        }
    }
}

fn stored(column: &str, value: &Value) -> Value {
    let fallback = match column {
        "description" => json!(""),
        "level" => json!("livre"),
        "position" => json!(0),
        _ => Value::Null,
    };

    if value.is_null() {
        fallback
    } else {
        value.clone()
    }
}
