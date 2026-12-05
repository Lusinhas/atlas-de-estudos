use axum::Router;
use worker::Env;

mod catalog;
mod editor;
mod library;
mod practice;
mod student;
mod support;
mod training;

pub(crate) fn router() -> Router<Env> {
    catalog::router()
        .merge(practice::router())
        .merge(library::router())
        .merge(training::router())
        .merge(student::router())
        .nest("/admin", editor::router())
}
