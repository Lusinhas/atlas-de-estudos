use axum::{Extension, Router, response::Response, routing::get};
use worker::{Env, send};

use super::super::records::{Resource, detail, list};
use super::super::support::Authorized;
use crate::features::{editor::records, media};
use crate::platform::http::reply;

pub(super) fn router() -> Router<Env> {
    Router::new()
        .route("/", get(list).post(upload))
        .route("/{id}", get(detail).put(update).delete(remove))
        .layer(Extension(Resource("assets")))
}

#[send]
async fn upload(Authorized { call, session }: Authorized) -> Response {
    reply(media::upload(call.request, &call.env, &session).await)
}

#[send]
async fn remove(Authorized { call, session }: Authorized<1>) -> Response {
    let [id] = call.params;

    reply(media::remove(&call.env, &session, &id).await)
}

#[send]
async fn update(Authorized { call, session }: Authorized<1>) -> Response {
    let [id] = call.params;
    reply(records::write(call.request, &call.env, &session, "assets", Some(&id)).await)
}
