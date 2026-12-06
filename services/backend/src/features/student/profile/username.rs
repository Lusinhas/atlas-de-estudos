use serde_json::Value;

use crate::transport::response::{Failure, Result};

pub(super) fn read(data: &Value) -> Result<Option<&str>> {
    let invalid = Failure(
        400,
        "INVALID_USERNAME",
        "Use de 3 a 32 letras sem acento, números, pontos, hífens ou sublinhados.",
    );
    if !data.as_object().is_some_and(|fields| fields.len() == 1) {
        return Err(invalid);
    }

    match data.get("username") {
        Some(Value::Null) => Ok(None),
        Some(Value::String(name))
            if (3..=32).contains(&name.len())
                && name.bytes().all(|c| {
                    c.is_ascii_alphanumeric() || matches!(c, b'.' | b'-' | b'_')
                }) =>
        {
            Ok(Some(name))
        }
        _ => Err(invalid),
    }
}
