mod catalog;
mod memo;

pub(crate) use catalog::{Catalog, changed};
pub(crate) use memo::{Memo, now};

pub(crate) const LIFETIME: u64 = 10_000;

#[cfg(all(test, not(target_arch = "wasm32")))]
#[path = "../../../tests/cache/mod.rs"]
mod tests;
