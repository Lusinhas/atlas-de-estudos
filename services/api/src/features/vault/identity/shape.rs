use serde::Deserialize;
use subtle::ConstantTimeEq;

#[derive(Deserialize)]
pub struct Device {
    pub id: String,
    #[serde(alias = "nome")]
    pub name: String,
    #[serde(alias = "plataforma")]
    pub platform: Option<String>,
}

impl Device {
    pub fn valid(&self) -> bool {
        device_id(&self.id)
            && !self.name.trim().is_empty()
            && self.name.len() <= 240
            && self.name.chars().count() <= 80
            && self
                .platform
                .as_ref()
                .is_none_or(|platform| platform.len() <= 240)
    }
}

pub fn vault_id(id: &str) -> bool {
    (20..=40).contains(&id.len())
        && id
            .bytes()
            .all(|byte| b"0123456789ABCDEFGHJKMNPQRSTVWXYZ".contains(&byte))
}

pub fn device_id(id: &str) -> bool {
    (8..=80).contains(&id.len()) && !id.chars().any(char::is_control)
}

pub fn auth_hash(hash: &str) -> bool {
    hash.len() == 64
        && hash
            .bytes()
            .all(|b| b.is_ascii_digit() || (b'a'..=b'f').contains(&b))
}

pub fn equal(left: &str, right: &str) -> bool {
    bool::from(left.as_bytes().ct_eq(right.as_bytes()))
}
