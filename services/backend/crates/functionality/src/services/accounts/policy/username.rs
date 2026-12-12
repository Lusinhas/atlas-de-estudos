use serde_json::Value;

use atlas_interface::models::{Failure, Result};

pub(crate) fn read(data: &Value) -> Result<Option<&str>> {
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

#[cfg(all(test, not(target_arch = "wasm32")))]
mod tests {
    use serde_json::json;

    use super::read;

    #[test]
    fn a_username_is_set_or_cleared_with_the_only_field() {
        let longest = "a".repeat(32);

        assert_eq!(read(&json!({"username": "A-._1"})).unwrap(), Some("A-._1"));
        assert_eq!(
            read(&json!({"username": longest})).unwrap(),
            Some(longest.as_str())
        );
        assert_eq!(read(&json!({"username": null})).unwrap(), None);
    }

    #[test]
    fn invalid_names_and_extra_fields_are_refused() {
        let long = "a".repeat(33);

        for data in [
            json!({"username": "ab"}),
            json!({"username": long}),
            json!({"username": "Ana Lu"}),
            json!({"username": "João"}),
            json!({"username": 7}),
            json!({"username": "valido", "email": "ana@example.test"}),
            json!({}),
            json!("valido"),
        ] {
            let error = read(&data).unwrap_err();

            assert_eq!(error.1, "INVALID_USERNAME", "{data}");
        }
    }
}
