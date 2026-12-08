use crate::openapi::Contract;

mod check;
mod examples;
mod guides;
mod summary;

pub(super) fn register(doc: &mut Contract) {
    check::register(doc);
    examples::register(doc);
    guides::register(doc);
    summary::register(doc);
}
