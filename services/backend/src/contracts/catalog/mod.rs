use crate::openapi::Contract;

mod models;
mod overview;
mod routes;

pub(super) fn register(doc: &mut Contract) {
    routes::register(doc);
    models::register(doc);
    overview::register(doc);
}
