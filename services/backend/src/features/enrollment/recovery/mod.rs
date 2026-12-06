mod options;
mod request;
mod reset;
mod state;

use axum::{Router, routing::post};
use worker::Env;

use crate::transport::response::{Failure, Result};

pub(crate) fn available(env: &Env) -> bool {
    super::delivery::configured(env).is_ok()
}

fn require_delivery(env: &Env) -> Result<()> {
    if !available(env) {
        return Err(Failure(
            503,
            "RECOVERY_UNAVAILABLE",
            "A recuperação por e-mail não está disponível.",
        ));
    }

    Ok(())
}

pub(super) fn routes() -> Router<Env> {
    Router::new()
        .route("/api/student/password/reset/options", post(options::show))
        .route("/api/student/password/reset/request", post(request::send))
        .route(
            "/api/student/password/reset/complete",
            post(reset::complete),
        )
}
