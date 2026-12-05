pub(crate) mod account;
pub(crate) mod archive;
pub mod bank;
pub(crate) mod editor;
pub mod library;
pub mod media;
pub mod practice;
pub mod study;
pub(crate) mod vault;
pub mod writing;

pub fn router() -> axum::Router<worker::Env> {
    bank::router()
        .merge(library::router())
        .merge(media::router())
        .merge(practice::router())
        .merge(study::router())
        .merge(writing::router())
        .merge(account::routes())
        .merge(editor::routes())
        .merge(archive::routes())
        .merge(vault::routes())
}
