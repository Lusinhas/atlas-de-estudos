mod exams;
mod questions;

use axum::Router;
use worker::Env;

pub(super) fn router() -> Router<Env> {
    questions::router().merge(exams::router())
}
