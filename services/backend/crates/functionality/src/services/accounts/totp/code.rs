use totp_rs::{Builder, Secret};
use url::Url;

use atlas_infrastructure::services::crypto::equal;
use atlas_interface::models::{Failure, Result};

const STEP: u64 = 30;

pub(crate) fn setup(secret: &[u8], account: &str) -> Result<(String, String)> {
    let key = Secret::from(secret).to_base32();
    let mut uri = Url::parse("otpauth://totp/").map_err(|_| Failure::input())?;

    uri.path_segments_mut()
        .map_err(|_| Failure::input())?
        .pop_if_empty()
        .push(&format!("Atlas de Estudos:{}", account.replace(':', " ")));
    uri.query_pairs_mut()
        .append_pair("secret", &key)
        .append_pair("issuer", "Atlas de Estudos")
        .append_pair("algorithm", "SHA1")
        .append_pair("digits", "6")
        .append_pair("period", "30");

    Ok((key, uri.into()))
}

pub(crate) fn timestep(secret: &[u8], code: &str, now: u64) -> Result<u64> {
    if !valid_input(code) {
        return Err(Failure::input());
    }

    let totp = Builder::new()
        .with_secret(Secret::from(secret))
        .build()
        .map_err(|_| Failure::denied())?;
    let current = now / STEP;

    [current + 1, current, current.saturating_sub(1)]
        .into_iter()
        .find(|tick| equal(&totp.generate(tick * STEP).to_string(), code))
        .ok_or_else(Failure::denied)
}

pub(crate) fn valid_input(code: &str) -> bool {
    code.len() == 6 && code.bytes().all(|byte| byte.is_ascii_digit())
}

#[cfg(all(test, not(target_arch = "wasm32")))]
mod tests {
    use super::timestep;

    #[test]
    fn verifies_the_rfc_6238_sha1_vector_truncated_to_six_digits() {
        let secret = b"12345678901234567890";

        assert_eq!(timestep(secret, "287082", 59).unwrap(), 1);
        assert_eq!(timestep(secret, "287082", 60).unwrap(), 1);
        assert!(timestep(secret, "287082", 90).is_err());
        assert!(timestep(secret, "28708", 59).is_err());
    }
}
