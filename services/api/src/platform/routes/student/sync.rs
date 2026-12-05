use axum::{
    Router,
    routing::{get, post},
};
use worker::{Env, send};

use super::vault::VaultSession;
use crate::features::vault;
use crate::platform::http::{HttpResult, respond};

pub(super) fn router() -> Router<Env> {
    Router::new()
        .route("/sync/pull", get(pull))
        .route("/sync/push", post(push))
}

#[send]
async fn pull(VaultSession { call, db, access }: VaultSession) -> HttpResult {
    respond(vault::pull(&call.request, &db, &access.id).await)
}

#[send]
async fn push(VaultSession { call, db, access }: VaultSession) -> HttpResult {
    respond(vault::push(call.request, &db, &access.id).await)
}
