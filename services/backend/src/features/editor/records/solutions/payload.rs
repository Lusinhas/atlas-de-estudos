use serde_json::{Value, from_str, json};

use super::super::document;

pub(in crate::features::editor::records) fn parse(
    value: Value,
) -> Option<(Value, Vec<Value>)> {
    if value.is_null() {
        return Some((value, Vec::new()));
    }
    let mut fields = value.as_object()?.clone();
    if !fields.keys().all(|key| {
        matches!(
            key.as_str(),
            "id" | "title"
                | "why"
                | "author"
                | "kind"
                | "sourceProvider"
                | "sourcePage"
                | "sourceUrl"
                | "steps"
                | "parts"
        )
    }) {
        return None;
    }

    let steps = document::parse(fields.get("steps")?, false)?;
    let mut media = steps.media;
    fields.insert("steps".into(), from_str(steps.value.as_str()?).ok()?);

    let mut parts = Vec::new();
    for part in fields.get("parts")?.as_array()? {
        let part = part.as_object()?;
        if !part
            .keys()
            .all(|key| matches!(key.as_str(), "label" | "title" | "blocks"))
        {
            return None;
        }
        let label = part.get("label")?.as_str()?;
        if label.trim().is_empty() || label.chars().count() > 8 || parts.len() >= 32 {
            return None;
        }
        let blocks = document::parse(part.get("blocks")?, false)?;
        media.extend(blocks.media);
        let blocks: Value = from_str(blocks.value.as_str()?).ok()?;
        parts.push(json!({"label":label,"title":optional_text(part.get("title"),300)?,"blocks":blocks}));
    }
    fields.insert("parts".into(), Value::Array(parts));

    for key in ["title", "why", "author", "sourceProvider", "sourceUrl"] {
        optional_text(fields.get(key), if key == "why" { 16_000 } else { 2048 })?;
    }
    if let Some(url) = fields.get("sourceUrl").and_then(Value::as_str) {
        let url = worker::Url::parse(url).ok()?;
        if !matches!(url.scheme(), "http" | "https") || url.host().is_none() {
            return None;
        }
    }
    if fields.get("sourcePage").is_some_and(|page| {
        !page.is_null()
            && !page
                .as_i64()
                .is_some_and(|page| (1..=10_000).contains(&page))
    }) || fields.get("kind").is_some_and(|kind| {
        !kind.is_null()
            && !matches!(kind.as_str(), Some("oficial" | "editorial" | "externo"))
    }) {
        return None;
    }

    Some((Value::Object(fields), media))
}

fn optional_text(value: Option<&Value>, limit: usize) -> Option<Value> {
    match value {
        None | Some(Value::Null) => Some(Value::Null),
        Some(Value::String(text)) if text.chars().count() <= limit => {
            Some(Value::from(text.as_str()))
        }
        _ => None,
    }
}
