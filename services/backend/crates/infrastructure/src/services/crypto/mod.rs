mod cipher;
mod entropy;

use sha2::{Digest, Sha256};
use subtle::ConstantTimeEq;

pub use cipher::Cipher;
pub use entropy::random;

pub fn hash(data: &[u8]) -> String {
    hex::encode(Sha256::digest(data))
}

pub fn equal(left: &str, right: &str) -> bool {
    left.as_bytes().ct_eq(right.as_bytes()).into()
}
