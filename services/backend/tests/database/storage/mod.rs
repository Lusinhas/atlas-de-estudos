pub(super) use fixture::{apply, catalog};
pub(super) use schema::migrations;

mod fixture;
mod grading;
mod upgrade;

#[path = "../../support/schema.rs"]
mod schema;
