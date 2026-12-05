use axum::{Extension, Router, response::Response, routing::get};
use worker::{Env, send};

use super::super::support::Authorized;
use super::queries::{Resource, detail, list};
use crate::features::editor::records;
use crate::platform::http::reply;

pub(super) fn router(resource: &'static str) -> Router<Env> {
    let record = get(detail).put(update);
    let record = if resource == "questions" {
        record
    } else {
        record.delete(remove)
    };
    Router::new()
        .route("/", get(list).post(create))
        .route("/{id}", record)
        .layer(Extension(Resource(resource)))
}

#[send]
async fn create(
    Extension(Resource(resource)): Extension<Resource>,
    Authorized { call, session }: Authorized,
) -> Response {
    reply(records::write(call.request, &call.env, &session, resource, None).await)
}

#[send]
async fn update(
    Extension(Resource(resource)): Extension<Resource>,
    Authorized { call, session }: Authorized<1>,
) -> Response {
    let [id] = call.params;

    reply(records::write(call.request, &call.env, &session, resource, Some(&id)).await)
}

#[send]
async fn remove(
    Extension(Resource(resource)): Extension<Resource>,
    Authorized { call, session }: Authorized<1>,
) -> Response {
    let [id] = call.params;

    reply(records::remove(&call.env, &session, resource, &id).await)
}
