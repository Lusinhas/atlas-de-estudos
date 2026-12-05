use super::{Section, camel, flatten};
use crate::platform::http::response::{Failure, Result};
use serde_json::{Value, json};
use std::collections::BTreeMap;

pub fn values(
    s: Section,
    data: &Value,
    old: Option<&Value>,
) -> Result<BTreeMap<String, Value>> {
    let obj = data.as_object().ok_or_else(Failure::input)?;
    let mut map = BTreeMap::new();

    for column in s.columns.split_whitespace() {
        let Some(value) = obj.get(&camel(column)) else {
            continue;
        };
        validate(column, value, s)?;
        map.insert(column.to_string(), value.clone());
    }

    if old.is_none() {
        for column in s.required.split_whitespace() {
            if !map.contains_key(column) {
                return Err(Failure::input());
            }
        }

        for (col, default) in [("metadata", json!({})), ("context", json!([]))] {
            if s.columns.split_whitespace().any(|c| c == col) {
                map.entry(col.to_string()).or_insert(default);
            }
        }
    }

    if let Some(v) = map.get("statement") {
        map.insert("statement_text".into(), json!(flatten(v)));
    }

    if let Some(v) = map.get("content") {
        map.insert("search_text".into(), json!(flatten(v)));
    }

    Ok(map)
}

fn validate(col: &str, value: &Value, s: Section) -> Result<()> {
    if value.is_null() && !s.required.split_whitespace().any(|c| c == col) {
        return Ok(());
    }

    let valid = match col {
        "year" => value.as_u64().is_some_and(|n| (1800..=2500).contains(&n)),
        "number" => value.as_u64().is_some_and(|n| n > 0 && n <= 100000),
        "page" | "reading_minutes" | "position" => {
            value.as_u64().is_some_and(|n| n <= 100000)
        }
        "context" | "content" | "statement" => value.is_array(),
        "metadata" => value.is_object(),
        "slug" => value.as_str().is_some_and(|v| {
            !v.is_empty()
                && v.len() <= 256
                && v.bytes()
                    .all(|b| b.is_ascii_alphanumeric() || b == b'-' || b == b'_')
        }),
        "published_at" => value.as_str().is_some_and(|v| {
            time::OffsetDateTime::parse(
                v,
                &time::format_description::well_known::Rfc3339,
            )
            .is_ok()
        }),
        _ => value.as_str().is_some_and(|v| {
            v.len() <= 16000
                && (!s.required.split_whitespace().any(|c| c == col)
                    || !v.trim().is_empty())
        }),
    };

    if valid { Ok(()) } else { Err(Failure::input()) }
}
