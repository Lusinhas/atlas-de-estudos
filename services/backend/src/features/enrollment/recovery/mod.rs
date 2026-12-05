mod request;
mod reset;

use axum::{Router, routing::post};
use worker::Env;

pub(super) fn routes() -> Router<Env> {
    Router::new()
        .route("/api/student/password/reset/request", post(request::send))
        .route(
            "/api/student/password/reset/complete",
            post(reset::complete),
        )
}
