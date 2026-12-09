use crate::openapi::Contract;

mod models;

pub(super) fn register(doc: &mut Contract) {
    models::register(doc);
}
