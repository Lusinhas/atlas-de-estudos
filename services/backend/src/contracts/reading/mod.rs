use crate::openapi::Contract;

mod publication;
mod supplement;

pub(super) fn register(doc: &mut Contract) {
    publication::register(doc);
    supplement::register(doc);
}
