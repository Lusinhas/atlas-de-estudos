use axum::{Extension, Router, response::Response, routing::get};
use worker::{Env, send};

use super::super::support::Authorized;
use crate::features::editor::{catalog, change};
use crate::platform::http::reply;

#[derive(Clone, Copy)]
pub(in crate::platform::routes::editor) struct Resource(pub &'static str);

pub(super) fn router() -> Router<Env> {
    Router::new()
        .nest("/institutions", institutions())
        .nest(
            "/modules",
            Router::new()
                .route("/", get(list))
                .layer(Extension(Resource("modules"))),
        )
        .nest(
            "/audit",
            Router::new()
                .route("/", get(list))
                .route("/{id}", get(detail))
                .layer(Extension(Resource("audit"))),
        )
}

fn institutions() -> Router<Env> {
    Router::new()
        .route("/", get(list).post(create))
        .route("/{id}", get(detail))
        .layer(Extension(Resource("institutions")))
}

#[send]
pub(in crate::platform::routes::editor) async fn list(
    Extension(Resource(resource)): Extension<Resource>,
    Authorized { call, .. }: Authorized,
) -> Response {
    reply(catalog::list(&call.request, &call.env, resource).await)
}

#[send]
pub(in crate::platform::routes::editor) async fn detail(
    Extension(Resource(resource)): Extension<Resource>,
    Authorized { call, .. }: Authorized<1>,
) -> Response {
    let [id] = call.params;

    reply(catalog::detail(&call.env, resource, &id).await)
}

#[send]
async fn create(Authorized { call, session }: Authorized) -> Response {
    reply(change::institution(call.request, &call.env, &session).await)
}
