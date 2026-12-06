use crate::openapi::Contract;

mod examples;
mod guides;
mod summary;

pub(super) fn register(doc: &mut Contract) {
    examples::register(doc);
    guides::register(doc);
    summary::register(doc);
}
