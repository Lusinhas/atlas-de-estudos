use std::result::Result as StdResult;

use axum::{extract::FromRequest, response::Response};
use worker::{Env, Method, Request, Result, send::SendFuture};

use super::Authorized;
use crate::features::editor::auth::{Session, load};
use crate::platform::http::{Call, problem, reply};

impl<const N: usize> FromRequest<Env> for Authorized<N> {
    type Rejection = Response;

    async fn from_request(
        req: axum::extract::Request,
        env: &Env,
    ) -> StdResult<Self, Response> {
        let call = Call::from_request(req, env).await?;
        let session = SendFuture::new(authorize(&call.request, env))
            .await
            .map_err(|error| reply(Err(error)))?
            .map_err(|response| reply(Ok(response)))?;

        Ok(Self { call, session })
    }
}

async fn authorize(
    req: &Request,
    env: &Env,
) -> Result<StdResult<Session, worker::Response>> {
    let Some(session) = load(req, env).await? else {
        return problem(401, "UNAUTHORIZED", "Entre na área editorial.").map(Err);
    };

    if !matches!(req.method(), Method::Get | Method::Head)
        && !session.permits(req, env)?
    {
        return problem(403, "CSRF", "A autorização da operação expirou.").map(Err);
    }

    Ok(Ok(session))
}
