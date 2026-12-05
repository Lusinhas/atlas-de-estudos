use axum::{Router, routing::get};
use worker::Env;

use super::support::{health, read};
use discovery::{catalog, dashboard, institutions, search};

mod discovery;

pub(super) fn router() -> Router<Env> {
    Router::new()
        .route("/health", get(health))
        .route("/institutions", read(institutions))
        .route("/catalog", read(catalog))
        .route("/dashboard", read(dashboard))
        .route("/search", read(search))
}
