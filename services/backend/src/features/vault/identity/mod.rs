pub use auth::{Vault, authenticate, gone, unauthorized};
pub use shape::{Device, auth_hash, device_id, equal, vault_id};

mod auth;
mod shape;
