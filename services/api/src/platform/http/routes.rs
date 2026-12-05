use axum::{
    Router, middleware,
    routing::{delete, get, patch, post},
};
use worker::Env;

use super::bridge::access;
use super::{not_found, policy, problem, reply};
use crate::platform::routes::router as public_router;

pub fn router(env: Env) -> Router {
    public_router()
        .merge(admin())
        .merge(student())
        .fallback(|| async { reply(not_found()) })
        .method_not_allowed_fallback(|| async {
            reply(problem(405, "METHOD_NOT_ALLOWED", "Método indisponível."))
        })
        .layer(middleware::from_fn(policy::headers))
        .with_state(env)
}

fn admin() -> Router<Env> {
    let mut router = Router::new()
        .route("/api/admin/login", post(access))
        .route("/api/admin/me", get(access))
        .route("/api/admin/logout", post(access))
        .route(
            "/api/admin/questions/{id}",
            get(access).put(access).patch(access).delete(access),
        )
        .route("/api/admin/questions", get(access).post(access))
        .route("/api/admin/questions/{id}/hints", patch(access))
        .route("/api/admin/modules", get(access))
        .route("/api/admin/institutions", get(access).post(access))
        .route("/api/admin/assets", get(access).post(access))
        .route("/api/admin/assets/{id}", get(access).delete(access))
        .route("/api/admin/import", post(access))
        .route("/api/admin/export/plan", get(access))
        .route("/api/admin/export/part", get(access));

    for resource in ["lessons", "exams", "essays"] {
        router = router
            .route(&format!("/api/admin/{resource}"), get(access).post(access))
            .route(
                &format!("/api/admin/{resource}/{{id}}"),
                get(access).put(access),
            );
    }

    router
        .route("/api/admin/institutions/{id}", get(access))
        .route("/api/admin/audit", get(access))
        .route("/api/admin/audit/{id}", get(access))
}

fn student() -> Router<Env> {
    Router::new()
        .route("/api/assets/{*key}", get(access).head(access))
        .route("/api/vaults", post(access))
        .route("/api/vaults/authenticate", post(access))
        .route("/api/vaults/me", get(access).delete(access))
        .route("/api/vaults/devices", post(access))
        .route("/api/vaults/devices/{id}", delete(access))
        .route("/api/sync/pull", get(access))
        .route("/api/sync/push", post(access))
        .route("/api/simulations", get(access).post(access))
        .route("/api/simulations/{id}", get(access))
}
