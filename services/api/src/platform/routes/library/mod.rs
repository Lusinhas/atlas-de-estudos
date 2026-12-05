use axum::Router;
use worker::Env;

mod lessons;
mod writing;

pub(super) fn router() -> Router<Env> {
    lessons::router().merge(writing::router())
}
