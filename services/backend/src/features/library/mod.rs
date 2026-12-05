use axum::{Router, routing::get};

mod catalog;
mod discovery;

pub fn router() -> Router<worker::Env> {
    Router::new()
        .route("/api/health", get(discovery::health))
        .route("/api/catalog", get(catalog::read))
        .route("/api/institutions", get(catalog::institutions))
        .route("/api/dashboard", get(discovery::dashboard))
        .route("/api/search", get(discovery::search))
}
