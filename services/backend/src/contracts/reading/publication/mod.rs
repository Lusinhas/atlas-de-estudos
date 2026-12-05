use crate::openapi::Contract;

mod documents;
mod models;
mod routes;
mod training;

pub(super) fn register(doc: &mut Contract) {
    routes::register(doc);
    documents::register(doc);
    models::register(doc);
    training::register(doc);
}
