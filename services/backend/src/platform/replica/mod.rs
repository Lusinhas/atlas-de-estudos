mod bookmark;
mod link;

pub(crate) use bookmark::{remember, scope};
pub use link::Link;

#[cfg(all(test, not(target_arch = "wasm32")))]
use bookmark::{constraint, valid};

#[cfg(all(test, not(target_arch = "wasm32")))]
#[path = "../../../tests/replica/mod.rs"]
mod tests;
