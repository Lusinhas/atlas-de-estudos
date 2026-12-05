use axum::{
    Router,
    routing::{get, post},
};
use worker::Env;

use actions::{identity, login, logout, password};

mod actions;

pub(super) fn router() -> Router<Env> {
    Router::new()
        .route("/login", post(login))
        .route("/me", get(identity))
        .route("/logout", post(logout))
        .route("/password", post(password))
}
