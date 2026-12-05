use axum::{
    Router,
    extract::{FromRequest, Request as AxumRequest},
    response::Response,
    routing::{delete, get, post},
};
use worker::{D1Database, Env, send, send::SendFuture};

use crate::features::vault::{self, Vault};
use crate::platform::http::{Call, HttpResult, reply, respond};

pub(super) fn router() -> Router<Env> {
    Router::new()
        .route("/vaults", post(create))
        .route("/vaults/authenticate", post(status))
        .route("/vaults/me", get(status).delete(erase))
        .route("/vaults/devices", post(attach))
        .route("/vaults/devices/{id}", delete(detach))
}

pub(super) struct VaultSession<const N: usize = 0> {
    pub call: Call<N>,
    pub db: D1Database,
    pub access: Vault,
}

impl<const N: usize> FromRequest<Env> for VaultSession<N> {
    type Rejection = Response;

    async fn from_request(request: AxumRequest, env: &Env) -> Result<Self, Response> {
        let call = Call::from_request(request, env).await?;
        let access = SendFuture::new(vault::authenticate(&call.request, env))
            .await
            .map_err(|error| reply(Err(error)))?
            .map_err(|response| reply(Ok(response)))?;
        let db = env.d1("DB").map_err(|error| reply(Err(error)))?;

        Ok(Self { call, db, access })
    }
}

#[send]
async fn create(Call { request, env, .. }: Call) -> HttpResult {
    respond(vault::create(request, &env).await)
}

#[send]
async fn status(VaultSession { db, access, .. }: VaultSession) -> HttpResult {
    respond(vault::status(&db, access).await)
}

#[send]
async fn erase(VaultSession { db, access, .. }: VaultSession) -> HttpResult {
    respond(vault::erase(&db, &access.id).await)
}

#[send]
async fn attach(VaultSession { call, db, access }: VaultSession) -> HttpResult {
    respond(vault::attach(call.request, &db, &access.id).await)
}

#[send]
async fn detach(VaultSession { call, db, access }: VaultSession<1>) -> HttpResult {
    let [device] = call.params;

    respond(vault::detach(&db, &access.id, &device).await)
}
