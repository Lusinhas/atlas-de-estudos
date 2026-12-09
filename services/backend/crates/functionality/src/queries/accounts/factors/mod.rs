mod attempts;
mod challenge;
mod management;
mod methods;

pub(crate) use attempts::attempt;
pub(crate) use challenge::{consume, save};
pub(crate) use management::{activate, remove};
pub(crate) use methods::methods;
pub(crate) use methods::{descriptors, recent};

#[cfg(all(test, not(target_arch = "wasm32")))]
#[path = "../../../../../../tests/factors/store.rs"]
mod tests;
