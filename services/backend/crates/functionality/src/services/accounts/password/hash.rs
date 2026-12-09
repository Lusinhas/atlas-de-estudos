use argon2::{Argon2, PasswordHash, PasswordHasher, PasswordVerifier};
use serde_json::Value;

use atlas_interface::response::{Failure, Result};

use crate::services::accounts::password::policy;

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
        let raw = atlas_infrastructure::crypto::random(16);
        let salt = argon2::password_hash::SaltString::encode_b64(raw.as_bytes())
            .map_err(|_| Failure::input())?;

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
