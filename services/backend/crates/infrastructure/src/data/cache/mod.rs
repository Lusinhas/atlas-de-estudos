mod catalog;
mod memo;

pub use catalog::{Catalog, changed};
pub use memo::{Memo, now};

pub const LIFETIME: u64 = 10_000;

#[cfg(all(test, not(target_arch = "wasm32")))]
#[path = "../../../../../tests/cache/mod.rs"]
mod tests;
