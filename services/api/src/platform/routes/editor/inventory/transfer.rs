use axum::{
    Router,
    response::Response,
    routing::{get, post},
};
use worker::{Env, send};

use super::super::support::Authorized;
use crate::features::editor::archive;
use crate::platform::http::reply;

pub(super) fn router() -> Router<Env> {
    Router::new()
        .route("/import", post(import))
        .route("/export/plan", get(plan))
        .route("/export/part", get(part))
}

#[send]
async fn import(Authorized { call, session }: Authorized) -> Response {
    reply(archive::import(call.request, &call.env, &session).await)
}

#[send]
async fn plan(Authorized { call, .. }: Authorized) -> Response {
    reply(archive::plan(&call.request, &call.env).await)
}

#[send]
async fn part(Authorized { call, .. }: Authorized) -> Response {
    reply(archive::part(&call.request, &call.env).await)
}
