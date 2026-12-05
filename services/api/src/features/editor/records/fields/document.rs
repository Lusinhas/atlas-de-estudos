use serde_json::{Value, json};

use super::value::text;

pub(in crate::features::editor::records) fn document(
    value: &Value,
    optional: bool,
) -> Option<(Value, String)> {
    if optional && value.is_null() {
        return Some((Value::Null, String::new()));
    }

    let (paragraphs, plain) = match value {
        Value::String(raw) => {
            let plain = text(raw.trim(), 24_000)?;
            (json!([{"type":"paragraph","text":plain}]), plain.to_owned())
        }
        Value::Array(nodes) if (1..=120).contains(&nodes.len()) => {
            let mut paragraphs = Vec::with_capacity(nodes.len());
            for node in nodes {
                let fields = node.as_object()?;
                if fields.len() != 2 || fields.get("type")?.as_str()? != "paragraph" {
                    return None;
                }

                paragraphs.push(text(fields.get("text")?.as_str()?, 24_000)?);
            }

            (value.clone(), paragraphs.join("\n"))
        }
        _ => return None,
    };

    if plain.chars().count() > 24_000 {
        return None;
    }

    Some((Value::String(paragraphs.to_string()), plain))
}
