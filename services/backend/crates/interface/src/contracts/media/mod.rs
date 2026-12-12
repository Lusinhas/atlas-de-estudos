use super::Contract;

mod routes;

pub(super) fn register(doc: &mut Contract) {
    routes::register(doc);
}
