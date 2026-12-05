use axum::response::Response;
use worker::send;

use super::super::support::Authorized;
use crate::features::editor::auth;
use crate::platform::http::{Call, reply};

#[send]
pub(super) async fn login(Call { request, env, .. }: Call) -> Response {
    reply(auth::login(request, &env).await)
}

pub(super) async fn identity(Authorized { session, .. }: Authorized) -> Response {
    reply(worker::Response::from_json(&session.payload()))
}

#[send]
pub(super) async fn logout(Authorized { call, session }: Authorized) -> Response {
    reply(auth::logout(&call.request, &call.env, &session).await)
}

#[send]
pub(super) async fn password(Authorized { call, session }: Authorized) -> Response {
    reply(
        crate::features::editor::security::change(call.request, &call.env, &session)
            .await,
    )
}
