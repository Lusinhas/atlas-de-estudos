mod catalog;
mod memo;

pub use catalog::{Catalog, changed};
pub use memo::{Memo, now};

pub const LIFETIME: u64 = 10_000;
