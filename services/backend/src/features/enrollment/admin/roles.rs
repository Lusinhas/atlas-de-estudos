use serde_json::{Value, json};

use crate::transport::response::{Failure, Result};

pub(super) fn create(value: &Value) -> Result<&str> {
    Ok(role(value.get("role"))?.unwrap_or("student"))
}

pub(super) fn patch(value: &Value) -> Result<[Value; 2]> {
    let data = value.as_object().ok_or_else(Failure::input)?;

    if data.is_empty() || data.keys().any(|key| key != "disabled" && key != "role") {
        return Err(Failure::input());
    }

    let disabled = data
        .get("disabled")
        .map(|value| value.as_bool().ok_or_else(Failure::input))
        .transpose()?;
    let role = role(data.get("role"))?;

    Ok([json!(disabled), json!(role)])
}

fn role(field: Option<&Value>) -> Result<Option<&str>> {
    field
        .map(|value| {
            value
                .as_str()
                .filter(|role| matches!(*role, "student" | "editor" | "admin"))
                .ok_or_else(Failure::input)
        })
        .transpose()
}
