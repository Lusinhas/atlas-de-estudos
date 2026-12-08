pub mod archive;
pub(crate) mod content;
pub mod media;
mod records;

pub fn routes() -> axum::Router<worker::Env> {
    records::routes()
}
