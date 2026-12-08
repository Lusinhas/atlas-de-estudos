mod assertion;
mod options;
mod registration;
mod response;

use passkey_auth::{Challenge, Webauthn};
use serde_json::Value;

use super::http::Origin;
use atlas_interface::response::{Failure, Result};

pub(super) use assertion::verify;
pub(super) use options::{authentication, registration};
pub(super) use registration::register;

fn verifier(origin: &Origin) -> Webauthn {
    Webauthn::new(&origin.rp, "Atlas de Estudos", &origin.value)
        .strict_base64(true)
        .require_user_verification(true)
}

fn challenge(saved: &Value) -> Result<Challenge> {
    let value = saved.as_str().ok_or_else(Failure::denied)?;

    response::decode(value).map(Challenge)
}

#[cfg(all(test, not(target_arch = "wasm32")))]
#[path = "../../../../../../tests/passkey/legacy.rs"]
mod legacy;
