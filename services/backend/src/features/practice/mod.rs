use axum::{Router, extract::DefaultBodyLimit, routing::get};

pub mod assessments;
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
        .merge(crate::features::notebook::public_routes())
}
