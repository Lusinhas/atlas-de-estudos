pub mod application;
pub mod features;
pub mod platform;
pub mod transport;

#[cfg(test)]
#[path = "../tests/editorial/mod.rs"]
mod editorial_tests;

#[cfg(all(test, not(target_arch = "wasm32")))]
#[path = "../tests/curriculum/mod.rs"]
mod curriculum_tests;

#[cfg(all(test, not(target_arch = "wasm32")))]
#[path = "../tests/listing/mod.rs"]
mod listing_tests;

#[cfg(all(test, not(target_arch = "wasm32")))]
#[path = "../tests/support/schema.rs"]
mod schema;
