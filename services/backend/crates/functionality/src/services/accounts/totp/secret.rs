use aes_gcm::aead::{Aead, KeyInit, Payload};
use aes_gcm::{Aes256Gcm, Nonce};

use atlas_infrastructure::services::crypto::random;
use atlas_interface::models::{Failure, Result};

type Iv = [u8; 12];

pub(crate) fn seal(env: &worker::Env, student: &str, value: &[u8]) -> Result<String> {
    let iv: Iv = bytes(12).try_into().map_err(|_| unavailable())?;
    let aad = format!("atlas:student:totp:v1:{student}");
    let encrypted = cipher(env)?
        .encrypt(
            &Nonce::from(iv),
            Payload {
                msg: value,
                aad: aad.as_bytes(),
            },
        )
        .map_err(|_| unavailable())?;

    Ok(format!("{}{}", hex::encode(iv), hex::encode(encrypted)))
}

pub(crate) fn open(env: &worker::Env, student: &str, stored: &str) -> Result<Vec<u8>> {
    let (iv, encrypted) = stored.split_at_checked(24).ok_or_else(unavailable)?;
    let iv: Iv = hex::decode(iv)
        .map_err(|_| unavailable())?
        .try_into()
        .map_err(|_| unavailable())?;
    let encrypted = hex::decode(encrypted).map_err(|_| unavailable())?;
    let aad = format!("atlas:student:totp:v1:{student}");

    cipher(env)?
        .decrypt(
            &Nonce::from(iv),
            Payload {
                msg: &encrypted,
                aad: aad.as_bytes(),
            },
        )
        .map_err(|_| unavailable())
}

pub(crate) fn bytes(length: usize) -> Vec<u8> {
    hex::decode(random(length)).expect("hexadecimal entropy")
}

fn cipher(env: &worker::Env) -> Result<Aes256Gcm> {
    let secret = env
        .secret("ATLAS_STUDENT_MFA_KEY")
        .map_err(|_| unavailable())?;
    let key = hex::decode(secret.to_string()).map_err(|_| unavailable())?;

    Aes256Gcm::new_from_slice(&key).map_err(|_| unavailable())
}

fn unavailable() -> Failure {
    Failure(
        503,
        "MFA_UNAVAILABLE",
        "A verificação está temporariamente indisponível.",
    )
}
