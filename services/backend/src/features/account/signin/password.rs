use crate::transport::response::{Failure, Result};
use argon2::{Argon2, PasswordHash, PasswordHasher, PasswordVerifier};

pub fn verify(password: &str, hash: &str) -> bool {
    PasswordHash::new(hash).is_ok_and(|phc| {
        Argon2::default()
            .verify_password(password.as_bytes(), &phc)
            .is_ok()
    })
}

pub(crate) fn validate(password: &str) -> Result<()> {
    (12..=512)
        .contains(&password.len())
        .then_some(())
        .ok_or_else(Failure::input)
}

pub fn encode(password: &str) -> Result<String> {
    validate(password)?;

    let raw = crate::platform::crypto::random(16);
    let salt = argon2::password_hash::SaltString::encode_b64(raw.as_bytes())
        .map_err(|_| Failure::input())?;
    Argon2::default()
        .hash_password(password.as_bytes(), &salt)
        .map(|p| p.to_string())
        .map_err(|_| Failure::input())
}
