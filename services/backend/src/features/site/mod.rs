mod change;
mod icon;
mod identity;

pub(crate) use icon::sweep;
pub(crate) use identity::short_name;

use axum::{Router, routing::get};
use worker::Env;

pub(crate) fn routes() -> Router<Env> {
    Router::new()
        .route("/api/site", get(identity::public))
        .route("/api/site/icon/{key}", get(icon::serve))
        .route(
            "/api/admin/site",
            get(identity::read).patch(identity::update),
        )
}

#[cfg(all(test, not(target_arch = "wasm32")))]
#[path = "../../../tests/site/mod.rs"]
mod tests;
