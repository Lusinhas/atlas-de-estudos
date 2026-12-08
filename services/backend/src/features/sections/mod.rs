mod guard;
mod http;
mod section;
mod visibility;

pub(crate) use guard::guard;
pub(crate) use section::Section;
pub(crate) use visibility::Visibility;

use axum::{Router, routing::get};
use worker::Env;

pub(crate) fn routes() -> Router<Env> {
    Router::new()
        .route("/api/sections", get(http::public))
        .route("/api/admin/sections", get(http::read).patch(http::change))
}

#[cfg(all(test, not(target_arch = "wasm32")))]
#[path = "../../../tests/sections/mod.rs"]
mod tests;
