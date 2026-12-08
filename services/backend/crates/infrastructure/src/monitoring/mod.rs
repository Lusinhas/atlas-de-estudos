mod incident;

pub use incident::{Dependency, Incident};

#[cfg(test)]
#[path = "../../../../tests/monitoring/incidents.rs"]
mod tests;
