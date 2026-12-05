use serde_json::Value;

use crate::features::media;

pub(super) fn decode(mut row: Value, name: &str) -> Value {
    for field in [
        "statement",
        "context",
        "content",
        "metadata",
        "choices",
        "solution",
    ] {
        if let Some(node) = row.get_mut(field)
            && let Some(value) = node
                .as_str()
                .and_then(|raw| serde_json::from_str::<Value>(raw).ok())
        {
            *node = value;
        }
    }

    if name == "assets"
        && let Some(key) = row["key"].as_str()
    {
        row["url"] = Value::String(media::url(key));
    }

    media::rewrite_urls(&mut row);

    row
}
