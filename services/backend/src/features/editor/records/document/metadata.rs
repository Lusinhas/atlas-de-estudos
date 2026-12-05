use serde_json::{Value, json};

use super::validation::{Document, choice, optional, positive, text};

pub(super) fn activity(value: &Value) -> bool {
    let Some(object) = value.as_object() else {
        return false;
    };

    object.keys().all(|key| {
        matches!(
            key.as_str(),
            "kind" | "id" | "title" | "appendTo" | "retain"
        )
    }) && object
        .get("kind")
        .is_some_and(|kind| choice(kind, &["example", "exercise"]))
        && object.get("id").is_some_and(anchor)
        && object
            .get("title")
            .is_some_and(|title| nonempty(title, 200))
        && optional(object, "appendTo", anchor)
        && optional(object, "retain", |keep| {
            keep == true && object.contains_key("appendTo")
        })
}

pub(super) fn figure(document: &mut Document, value: &Value) -> Option<()> {
    let asset = value.as_object()?;
    let alt = asset.get("alt")?;
    if !asset.keys().all(|key| {
        matches!(
            key.as_str(),
            "key" | "assetId" | "alt" | "credit" | "caption" | "width" | "height"
        )
    }) || !nonempty(alt, 500)
        || !optional(asset, "credit", |value| text(value, 500))
        || !optional(asset, "caption", |value| text(value, 1000))
        || !optional(asset, "width", positive)
        || !optional(asset, "height", positive)
        || !optional(asset, "assetId", |value| {
            value.is_null() || nonempty(value, 128)
        })
    {
        return None;
    }

    let id = asset.get("assetId").and_then(Value::as_str);
    let key = asset.get("key");
    if !key.is_none_or(|key| {
        key.as_str().is_some_and(|key| {
            key.len() <= 500 && crate::features::media::valid_key(key)
        })
    }) || (id.is_none() && key.is_none())
    {
        return None;
    }

    document.media.push(json!({"id":id,"key":key}));
    document.append(alt)?;
    if let Some(caption) = asset.get("caption") {
        document.append(caption)?;
    }

    Some(())
}

fn anchor(value: &Value) -> bool {
    value.as_str().is_some_and(|text| {
        text.len() <= 120
            && text
                .as_bytes()
                .first()
                .is_some_and(u8::is_ascii_alphanumeric)
            && text
                .bytes()
                .all(|byte| byte.is_ascii_alphanumeric() || byte == b'-')
    })
}

fn nonempty(value: &Value, length: usize) -> bool {
    text(value, length) && value.as_str().is_some_and(|value| !value.trim().is_empty())
}
