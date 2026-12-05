mod lessons;
mod writing;

use axum::Router;
use worker::Env;

pub(super) fn router() -> Router<Env> {
    lessons::router().merge(writing::router())
}
