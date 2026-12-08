use axum::{Router, routing::get};

mod catalog;
mod dashboard;
mod discovery;
mod health;

pub fn router() -> Router<worker::Env> {
    Router::new()
        .route("/api/health", get(health::read))
        .route("/api/catalog", get(catalog::read))
        .route("/api/institutions", get(catalog::institutions))
        .route("/api/dashboard", get(dashboard::read))
        .route("/api/search", get(discovery::search))
}
