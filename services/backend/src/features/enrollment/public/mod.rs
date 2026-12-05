mod accounts;
mod verification;

use axum::{Router, routing::post};
use worker::Env;

pub(super) fn routes() -> Router<Env> {
    Router::new()
        .route("/api/student/register", post(accounts::register))
        .route("/api/student/resend", post(verification::resend))
        .route("/api/student/verify", post(verification::verify))
}
