use argon2::{Argon2, PasswordHash, PasswordHasher, PasswordVerifier};
use serde_json::Value;

use atlas_interface::models::{Failure, Result};

use crate::services::accounts::password::policy;
use argon2::password_hash::SaltString;
use atlas_infrastructure::services::crypto::random;

pub struct Replacement<'a>(&'a str);

impl<'a> Replacement<'a> {
    pub fn read(data: &'a Value, key: &str, identifier: &str) -> Result<Self> {
        let password = data[key].as_str().ok_or_else(Failure::input)?;

        Self::validate(password, identifier)
    }

    pub fn validate(password: &'a str, identifier: &str) -> Result<Self> {
        policy::check(password, identifier)?;

        Ok(Self(password))
    }

    pub fn encode(self) -> Result<String> {
        let raw = random(16);
        let salt =
            SaltString::encode_b64(raw.as_bytes()).map_err(|_| Failure::input())?;

        Argon2::default()
            .hash_password(self.0.as_bytes(), &salt)
            .map(|p| p.to_string())
            .map_err(|_| Failure::input())
    }
}

pub fn dummy(password: &str) {
    let _ = Argon2::default().hash_password_into(
        password.as_bytes(),
        b"atlas password verification",
        &mut [0; 32],
    );
}

pub fn verify(password: &str, hash: &str) -> bool {
    PasswordHash::new(hash).is_ok_and(|phc| {
        Argon2::default()
            .verify_password(password.as_bytes(), &phc)
            .is_ok()
    })
}

#[cfg(test)]
mod tests {
    use super::{Replacement, verify};

    #[test]
    fn passwords_use_salted_argon_and_verify_the_existing_account() {
        let replacement =
            || Replacement::validate("a secure test password", "editor").unwrap();
        let first = replacement().encode().unwrap();
        let second = replacement().encode().unwrap();

        assert_ne!(first, second);
        assert!(first.starts_with("$argon2id$"));
        assert!(verify("a secure test password", &first));
        assert!(!verify("an incorrect password", &first));
    }
}
