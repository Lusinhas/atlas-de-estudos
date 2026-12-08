use aes_gcm::aead::{Aead, KeyInit, Payload};
use aes_gcm::{Aes256Gcm, Nonce};
use base64::{Engine, engine::general_purpose::URL_SAFE_NO_PAD};

use super::random;

const IV: usize = 12;

pub(crate) struct Cipher(Aes256Gcm);

impl Cipher {
    pub(crate) fn from_hex(secret: &str) -> Option<Self> {
        let key = hex::decode(secret.trim()).ok()?;

        Aes256Gcm::new_from_slice(&key).ok().map(Self)
    }

    pub(crate) fn seal(&self, context: &str, plain: &[u8]) -> Option<String> {
        let iv: [u8; IV] = hex::decode(random(IV)).ok()?.try_into().ok()?;
        let content = Payload {
            msg: plain,
            aad: context.as_bytes(),
        };
        let sealed = self.0.encrypt(&Nonce::from(iv), content).ok()?;

        Some(URL_SAFE_NO_PAD.encode([iv.as_slice(), &sealed].concat()))
    }

    pub(crate) fn open(&self, context: &str, stored: &str) -> Option<Vec<u8>> {
        let bytes = URL_SAFE_NO_PAD.decode(stored).ok()?;
        let (iv, sealed) = bytes.split_at_checked(IV)?;
        let iv: [u8; IV] = iv.try_into().ok()?;
        let content = Payload {
            msg: sealed,
            aad: context.as_bytes(),
        };

        self.0.decrypt(&Nonce::from(iv), content).ok()
    }
}
