#[macro_use]
mod support;
mod catalog;
mod library;
mod practice;
mod training;

use axum::Router;
use worker::Env;

pub(crate) fn router() -> Router<Env> {
    catalog::router()
        .merge(practice::router())
        .merge(library::router())
        .merge(training::router())
}
