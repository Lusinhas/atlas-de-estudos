#[cfg(test)]
pub(crate) use stages::assign;

pub(super) use outline::grade;
pub use outline::outline;
pub(in crate::features::catalog) use plan::{EDITORIAL_PLAN, authored};
pub(super) use sequence::neighbors;

mod outline;
mod plan;
mod sequence;
mod stages;
