pub(crate) mod fields;
pub(crate) mod media;
mod mutation;
mod question;
mod records;

pub fn routes() -> axum::Router<worker::Env> {
    records::routes()
}
