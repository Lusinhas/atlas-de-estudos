use axum::Router;
use worker::Env;

mod exams;
mod questions;

pub(super) fn router() -> Router<Env> {
    questions::router().merge(exams::router())
}
