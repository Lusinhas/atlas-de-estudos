mod cipher;
mod entropy;

use sha2::Digest;

pub(crate) use cipher::Cipher;
pub(crate) use entropy::random;

pub(crate) fn hash(data: &[u8]) -> String {
    hex::encode(sha2::Sha256::digest(data))
}

pub(crate) fn equal(left: &str, right: &str) -> bool {
    subtle::ConstantTimeEq::ct_eq(left.as_bytes(), right.as_bytes()).into()
}
