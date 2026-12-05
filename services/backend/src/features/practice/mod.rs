use axum::{Router, extract::DefaultBodyLimit, routing::get};

pub mod assessments;
mod revision;
pub mod simulations;

pub fn router() -> Router<worker::Env> {
    Router::new()
        .route(
            "/api/assessments/{id}",
            get(assessments::read)
                .post(assessments::grade)
                .layer(DefaultBodyLimit::max(4096)),
        )
        .route(
            "/api/simulations",
            get(simulations::draw)
                .post(simulations::grade)
                .layer(DefaultBodyLimit::max(20_000)),
        )
        .route("/api/simulations/{id}", get(simulations::read))
        .route("/api/reviews", get(revision::reviews))
        .route("/api/offline", get(revision::browse))
        .route("/api/offline/{id}", get(revision::read))
}
