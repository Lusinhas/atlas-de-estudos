use serde_json::Value;

use super::super::valid_key;

pub fn url(key: &str) -> String {
    format!("/api/assets/{key}")
}

pub fn rewrite_urls(value: &mut Value) {
    match value {
        Value::String(text) => {
            if let Some(path) = legacy_path(text) {
                *text = path;
            }
        }
        Value::Array(items) => items.iter_mut().for_each(rewrite_urls),
        Value::Object(fields) => fields.values_mut().for_each(rewrite_urls),
        _ => {}
    }
}

fn legacy_path(value: &str) -> Option<String> {
    let path = value.strip_prefix("/api/acervo/")?;
    let boundary = path.find(['?', '#']).unwrap_or(path.len());
    let (key, tail) = path.split_at(boundary);
    if !valid_key(key) || tail.chars().any(char::is_whitespace) {
        return None;
    }

    let key = key
        .strip_prefix("midia/")
        .map_or_else(|| key.to_owned(), |suffix| format!("media/{suffix}"));

    Some(format!("{}{tail}", url(&key)))
}
