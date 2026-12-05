use super::Contract;

mod models;
mod routes;
mod supplement;
mod training;

pub(super) fn register(doc: &mut Contract) {
    routes::register(doc);
    models::register(doc);
    supplement::register(doc);
    training::register(doc);
}
