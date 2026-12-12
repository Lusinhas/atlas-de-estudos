use super::Contract;

mod library;
mod models;
mod routes;

pub(super) fn register(doc: &mut Contract) {
    routes::register(doc);
    models::register(doc);
    library::register(doc);
}
