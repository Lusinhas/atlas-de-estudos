pub(crate) mod curriculum;
pub(crate) mod fields;
pub(crate) mod icon;
pub(crate) mod lesson;
pub(crate) mod media;
mod mutation;
pub(crate) mod question;
mod records;
mod relations;

pub fn routes() -> axum::Router<worker::Env> {
    records::routes()
}
