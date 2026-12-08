mod accounts;
mod policies;
mod read;
mod roles;

use axum::{
    Router,
    routing::{get, patch},
};
use worker::Env;

pub(super) fn routes() -> Router<Env> {
    Router::new()
        .route(
            "/api/admin/student-settings",
            get(policies::read).patch(policies::change),
        )
        .route(
            "/api/admin/students",
            get(read::list).post(accounts::create),
        )
        .route("/api/admin/students/{id}", patch(accounts::toggle))
}
