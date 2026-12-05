#[cfg(test)]
pub(crate) use document::parse as parse_document;

pub use removal::remove;
pub use storage::write;

mod choices;
mod document;
mod fields;
mod removal;
mod solutions;
mod storage;
