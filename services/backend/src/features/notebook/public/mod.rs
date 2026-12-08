mod packages;
mod reviews;

use axum::{Router, routing::get};

pub(crate) fn routes() -> Router<worker::Env> {
    Router::new()
        .route("/api/offline", get(packages::browse))
        .route("/api/offline/{id}", get(packages::read))
        .route("/api/reviews", get(reviews::list))
}
