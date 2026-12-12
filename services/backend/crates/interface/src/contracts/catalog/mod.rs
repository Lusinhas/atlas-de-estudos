use crate::openapi::Contract;

mod models;
mod overview;
mod routes;
mod sections;

pub(super) fn register(doc: &mut Contract) {
    routes::register(doc);
    models::register(doc);
    overview::register(doc);
    sections::register(doc);
}
