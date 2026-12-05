use axum::{Router, middleware, response::Response};
use worker::Env;

use super::{not_found, policy, problem, reply};
use crate::platform::routes;

pub fn router(env: Env) -> Router {
    Router::new()
        .nest("/api", routes::router())
        .fallback(missing)
        .method_not_allowed_fallback(unsupported)
        .layer(middleware::from_fn(policy::headers))
        .with_state(env)
}

async fn missing() -> Response {
    reply(not_found())
}

async fn unsupported() -> Response {
    reply(problem(405, "METHOD_NOT_ALLOWED", "Método indisponível."))
}
