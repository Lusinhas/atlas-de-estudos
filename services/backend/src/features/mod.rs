pub mod bank;
pub mod library;
pub mod media;
pub mod practice;
pub mod study;
pub mod writing;

pub fn router() -> axum::Router<worker::Env> {
    bank::router()
        .merge(library::router())
        .merge(media::router())
        .merge(practice::router())
        .merge(study::router())
        .merge(writing::router())
}
