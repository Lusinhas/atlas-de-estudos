use serde_json::{Value, json};
use std::collections::BTreeMap;

use atlas_interface::response::{Failure, Result};

pub(crate) fn transcription(
    section: &str,
    data: &Value,
    old: Option<&Value>,
    map: &mut BTreeMap<String, Value>,
) -> Result<()> {
    let keys: &[&str] = match section {
        "questions" => &["statement", "choices", "answer", "context"],
        "essays" => &["title", "theme", "context"],
        _ => return Ok(()),
    };
    let changed = old.is_none()
        || keys
            .iter()
            .any(|k| data.get(k).is_some_and(|v| old.is_none_or(|o| v != &o[k])));
    let meta = map
        .get("metadata")
        .cloned()
        .or_else(|| old.map(|r| r["metadata"].clone()))
        .unwrap_or(json!({}));

    if !meta.is_object() {
        return Err(Failure::input());
    }

    let mut meta = meta;

    if changed || data.get("verified").is_some() {
        if !meta["transcription"].is_object() {
            meta["transcription"] = json!({});
        }

        let verified = !changed && data["verified"].as_bool() == Some(true);

        meta["transcription"]["status"] =
            json!(if verified { "verified" } else { "pending" });
        map.insert("metadata".into(), meta);
    }

    Ok(())
}
