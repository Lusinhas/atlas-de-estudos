use serde_json::json;
use url::Url;

use crate::services::accounts::policy::email;

pub(crate) fn validate(
    sender: &str,
    configured_origin: &str,
) -> Option<(String, String)> {
    let address = email(&json!({"email":sender})).ok()?;
    let url = Url::parse(configured_origin).ok()?;
    let origin = url.origin().ascii_serialization();

    (url.scheme() == "https" && url.as_str() == format!("{origin}/"))
        .then_some((address, origin))
}

#[cfg(all(test, not(target_arch = "wasm32")))]
mod tests {
    use super::validate;

    #[test]
    fn sender_requires_a_mailbox_and_an_exact_https_origin() {
        assert_eq!(
            validate("Atlas@Example.Org", "https://estudos.example.org"),
            Some((
                "atlas@example.org".into(),
                "https://estudos.example.org".into()
            )),
        );
        assert!(validate("", "https://estudos.example.org").is_none());
        assert!(validate("atlas@example.org", "").is_none());
        assert!(validate("atlas@example.org", "http://estudos.example.org").is_none());
        assert!(
            validate("atlas@example.org", "https://estudos.example.org/entrar")
                .is_none()
        );
        assert!(
            validate("atlas@example.org", "https://estudos.example.org/?q=a").is_none()
        );
    }
}
