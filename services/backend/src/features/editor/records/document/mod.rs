use serde_json::{Value, json};

pub(super) use validation::Document;

mod blocks;
mod layout;
mod metadata;
mod validation;

pub(crate) fn parse(value: &Value, optional: bool) -> Option<Document> {
    if optional && value.is_null() {
        return Some(Document::default());
    }

    let body = match value {
        Value::String(raw) => {
            let plain = raw.trim();
            if plain.is_empty() || plain.chars().count() > 24_000 {
                return None;
            }

            json!([{"type":"paragraph","text":plain}])
        }
        Value::Array(_) => value.clone(),
        _ => return None,
    };

    let mut document = Document::default();
    document.visit(body.as_array()?, 0)?;
    document.plain = document.plain.trim_end().chars().take(24_000).collect();
    document.value = Value::String(body.to_string());

    Some(document)
}
