use axum::Router;
use worker::Env;

pub(super) use queries::{Resource, detail, list};

mod content;
mod queries;
mod questions;

pub(super) fn router() -> Router<Env> {
    Router::new()
        .nest("/questions", questions::router())
        .nest("/lessons", content::router("lessons"))
        .nest("/exams", content::router("exams"))
        .nest("/essays", content::router("essays"))
        .merge(queries::router())
}
