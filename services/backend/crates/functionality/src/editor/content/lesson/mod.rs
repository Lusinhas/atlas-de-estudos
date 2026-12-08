pub(crate) mod check;
mod study;

pub(crate) use check::document;
pub(in crate::editor) use study::{append, forget, read};

#[cfg(all(test, not(target_arch = "wasm32")))]
#[path = "../../../../../../tests/lesson/mod.rs"]
mod tests;
