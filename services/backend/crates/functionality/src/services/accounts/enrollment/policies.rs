use serde_json::Value;

use atlas_interface::response::{Failure, Result};

pub(crate) fn patch(value: &Value) -> Result<[Value; 3]> {
    let keys = [
        "accessRequired",
        "registrationOpen",
        "emailVerificationRequired",
    ];
    let data = value.as_object().ok_or_else(Failure::input)?;

    if data.is_empty()
        || data
            .iter()
            .any(|(key, item)| !keys.contains(&key.as_str()) || !item.is_boolean())
    {
        return Err(Failure::input());
    }

    Ok(keys.map(|key| data.get(key).cloned().unwrap_or(Value::Null)))
}
