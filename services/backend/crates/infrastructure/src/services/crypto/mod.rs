mod cipher;
mod entropy;

use sha2::Digest;

pub use cipher::Cipher;
pub use entropy::random;

pub fn hash(data: &[u8]) -> String {
    hex::encode(sha2::Sha256::digest(data))
}

pub fn equal(left: &str, right: &str) -> bool {
    subtle::ConstantTimeEq::ct_eq(left.as_bytes(), right.as_bytes()).into()
}
