use axum::{
    Router,
    routing::{delete, get},
};
use worker::Env;

use crate::handlers::notebook::{
    live::socket,
    offline::{packages, reviews},
    sync::{erase, pull, push},
};

pub fn routes() -> Router<Env> {
    Router::new()
        .route("/api/notebook", delete(erase::handle))
        .route("/api/notebook/changes", get(pull::changes).post(push::save))
        .route("/api/notebook/live", get(socket::connect))
}

pub(crate) fn public_routes() -> Router<Env> {
    Router::new()
        .route("/api/offline", get(packages::browse))
        .route("/api/offline/{id}", get(packages::read))
        .route("/api/reviews", get(reviews::list))
}
