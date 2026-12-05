use axum::Router;
use worker::Env;

mod catalog;
mod library;
mod practice;
mod support;
mod training;

pub(crate) fn router() -> Router<Env> {
    catalog::router()
        .merge(practice::router())
        .merge(library::router())
        .merge(training::router())
}
