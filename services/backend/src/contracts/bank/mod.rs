use crate::openapi::Contract;

mod exams;
mod components;
mod questions;
mod routes;

pub(super) fn register(doc: &mut Contract) {
    routes::register(doc);
    exams::register(doc);
    components::register(doc);
    questions::register(doc);
}
