use serde_json::Value;

use crate::transport::response::{Failure, Result};

pub(super) fn changed<'a>(
    data: &'a Value,
    previous: Option<&Value>,
) -> Result<Option<&'a Value>> {
    let original = previous.and_then(|item| item.get("solution"));
    let single = data.get("solution");
    let list = data.get("solutions").map(from_list).transpose()?;

    if single.is_some_and(|value| !value.is_null() && !value.is_object()) {
        return Err(Failure::input());
    }

    let mut changed = None;
    for candidate in [single, list].into_iter().flatten() {
        if original == Some(candidate) {
            continue;
        }

        if changed.is_some_and(|value| value != candidate) {
            return Err(Failure(
                400,
                "INVALID_INPUT",
                "As duas versões da resolução são incompatíveis.",
            ));
        }

        changed = Some(candidate);
    }

    if changed.is_some_and(|value| !value.is_null() && !value["steps"].is_array()) {
        return Err(Failure::input());
    }

    Ok(changed)
}

fn from_list(value: &Value) -> Result<&Value> {
    match value.as_array().map(Vec::as_slice) {
        Some([]) => Ok(&Value::Null),
        Some([item]) if item.is_object() => Ok(item),
        _ => Err(Failure::input()),
    }
}
