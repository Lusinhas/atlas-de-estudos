mod attempts;
mod challenge;
mod management;
mod methods;

pub(super) use attempts::attempt;
pub(super) use challenge::{consume, save};
pub(super) use management::{activate, remove};
pub(crate) use methods::methods;
pub(super) use methods::{descriptors, recent};

#[cfg(all(test, not(target_arch = "wasm32")))]
#[path = "../../../../../../tests/factors/store.rs"]
mod tests;
