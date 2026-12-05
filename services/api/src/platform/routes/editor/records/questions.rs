use axum::{Router, response::Response, routing::patch};
use worker::{Env, send};

use super::super::support::Authorized;
use super::content;
use crate::features::editor::change;
use crate::platform::http::reply;

pub(super) fn router() -> Router<Env> {
    content::router("questions")
        .route("/{id}", patch(hints).delete(remove))
        .route("/{id}/hints", patch(hints))
}

#[send]
async fn hints(Authorized { call, session }: Authorized<1>) -> Response {
    let [id] = call.params;

    reply(change::hints(call.request, &call.env, &session, &id).await)
}

#[send]
async fn remove(Authorized { call, session }: Authorized<1>) -> Response {
    let [id] = call.params;

    reply(change::remove(&call.env, &session, &id).await)
}
