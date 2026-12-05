use crate::openapi::Contract;

mod components;
mod exams;
mod questions;
mod routes;

pub(super) fn register(doc: &mut Contract) {
    routes::register(doc);
    exams::register(doc);
    components::register(doc);
    questions::register(doc);
}
