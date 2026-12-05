mod account;
mod credential;
mod registry;

use axum::routing::{delete, get, post};
pub(super) use credential::access;
pub(super) use registry::linked;
pub fn routes() -> axum::Router<worker::Env> {
    axum::Router::new()
        .route("/api/vaults", post(account::create))
        .route("/api/vaults/authenticate", post(account::authenticate))
        .route("/api/vaults/me", get(account::me).delete(account::erase))
        .route("/api/vaults/devices", post(registry::add))
        .route("/api/vaults/devices/{id}", delete(registry::remove))
}
