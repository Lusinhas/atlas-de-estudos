mod options;
mod request;
mod reset;
mod state;

use axum::{Router, routing::post};
use worker::Env;

pub(super) fn routes() -> Router<Env> {
    Router::new()
        .route("/api/student/password/reset/options", post(options::show))
        .route("/api/student/password/reset/request", post(request::send))
        .route(
            "/api/student/password/reset/complete",
            post(reset::complete),
        )
}
