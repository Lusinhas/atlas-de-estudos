use serde_json::Value;

use atlas_interface::{
    models::{Failure, Result},
    services::field,
};

pub(crate) fn email(data: &Value) -> Result<String> {
    let address = field(data, "email", 254)?.trim();
    let (local, domain) = address.split_once('@').ok_or_else(Failure::input)?;
    let valid_local = !local.is_empty()
        && local.len() <= 64
        && !local.starts_with('.')
        && !local.ends_with('.')
        && !local.contains("..")
        && local.bytes().all(|ch| {
            ch.is_ascii_alphanumeric() || b".!#$%&'*+-/=?^_`{|}~".contains(&ch)
        });
    let valid_domain = domain.contains('.')
        && domain.split('.').all(|label| {
            !label.is_empty()
                && label.len() <= 63
                && !label.starts_with('-')
                && !label.ends_with('-')
                && label
                    .bytes()
                    .all(|ch| ch.is_ascii_alphanumeric() || ch == b'-')
        });

    if !valid_local || !valid_domain {
        return Err(Failure::input());
    }

    Ok(address.to_ascii_lowercase())
}

#[cfg(all(test, not(target_arch = "wasm32")))]
mod tests {
    use serde_json::json;

    use super::email;

    #[test]
    fn addresses_are_trimmed_and_lowercased() {
        let data = json!({"email": "  Ana.Lu+Atlas@Escola.Example.BR "});

        assert_eq!(email(&data).unwrap(), "ana.lu+atlas@escola.example.br");
    }

    #[test]
    fn malformed_or_oversized_addresses_are_refused() {
        let local = format!("{}@example.test", "a".repeat(65));
        let label = format!("ana@{}.test", "a".repeat(64));
        let total = format!("ana@{}test", "abcdefgh.".repeat(28));

        for address in [
            "",
            "   ",
            "ana",
            "@example.test",
            "ana@",
            "ana@localhost",
            ".ana@example.test",
            "ana.@example.test",
            "a..na@example.test",
            "ana lu@example.test",
            "ana@-example.test",
            "ana@example-.test",
            "ana@example..test",
            "ana@exa_mple.test",
            "anã@example.test",
            local.as_str(),
            label.as_str(),
            total.as_str(),
        ] {
            let error = email(&json!({"email": address})).unwrap_err();

            assert_eq!(error.1, "INVALID_INPUT", "{address}");
        }

        assert!(email(&json!({"email": 7})).is_err());
        assert!(email(&json!({})).is_err());
    }
}
