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
#[path = "../../../../../../tests/enrollment/delivery.rs"]
mod tests;
