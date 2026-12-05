use crate::features::archive::format::Table;
use crate::features::editor::fields::camel;
use crate::platform::crypto::hash;
use crate::platform::http::response::{Failure, Result};
use serde_json::{Value, json};

pub fn normalize(t: Table, value: &Value, date: &str) -> Result<Value> {
    let obj = value.as_object().ok_or_else(Failure::input)?;
    let mut row = json!({});

    for col in t.columns.split_whitespace() {
        if let Some(v) = obj.get(&camel(col)) {
            row[col] = if v.is_object() || v.is_array() {
                json!(v.to_string())
            } else {
                v.clone()
            };
        }
    }

    if t.columns.split_whitespace().any(|c| c == "created_at")
        && row["created_at"].is_null()
    {
        row["created_at"] = json!(date);
    }

    if t.keys == "id" && row["id"].is_null() {
        let seed = ["slug", "source_key", "key"]
            .iter()
            .find_map(|k| row[k].as_str())
            .ok_or_else(Failure::input)?;

        row["id"] = json!(hash(format!("{}:{seed}", t.name).as_bytes()));
    }

    if t.keys
        .split(',')
        .any(|key| row[key].as_str().is_none_or(str::is_empty))
    {
        return Err(Failure::input());
    }

    Ok(row)
}
