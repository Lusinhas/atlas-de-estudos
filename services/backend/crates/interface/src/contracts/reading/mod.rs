use crate::openapi::Contract;

mod courses;
mod publication;
mod supplement;

pub(super) fn register(doc: &mut Contract) {
    courses::register(doc);
    publication::register(doc);
    supplement::register(doc);
}
