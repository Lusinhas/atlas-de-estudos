pub(crate) mod policy;
mod profile;
pub(crate) mod session;
mod signin;

pub(crate) use signin::{credentials::logout, rotate};

use axum::{
    Router,
    routing::{get, patch, post},
};

pub(crate) fn routes() -> Router<worker::Env> {
    Router::new()
        .route("/api/student/session", get(signin::status))
        .route("/api/student/profile", patch(profile::update))
        .route("/api/student/login", post(signin::login))
        .route("/api/student/logout", post(signin::logout))
        .route("/api/student/password", post(signin::change))
}
