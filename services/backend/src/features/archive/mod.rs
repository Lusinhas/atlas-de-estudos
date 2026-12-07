mod catalog;
pub(crate) mod format;
pub(crate) mod intake;
pub(crate) mod restore;
mod store;

use axum::routing::{get, post};

pub fn routes() -> axum::Router<worker::Env> {
    axum::Router::new()
        .route("/api/admin/export/plan", get(store::plan))
        .route("/api/admin/export/{name}", get(store::download))
        .route("/api/admin/import", post(store::import))
}
