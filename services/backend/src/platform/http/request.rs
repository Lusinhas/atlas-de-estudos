use axum::{
    extract::{FromRequest, FromRequestParts, OriginalUri, Path, Request},
    http::request::Parts,
    response::Response,
};
use worker::{Env, Request as WorkerRequest};

use super::{not_found, reply};

pub(crate) struct Call<const N: usize = 0> {
    pub env: Env,
    pub request: WorkerRequest,
    pub params: [String; N],
}

pub(crate) struct Params<const N: usize>(pub [String; N]);

impl<const N: usize> FromRequest<Env> for Call<N> {
    type Rejection = Response;

    async fn from_request(request: Request, env: &Env) -> Result<Self, Response> {
        let (mut parts, body) = request.into_parts();
        let Params(params) = Params::from_request_parts(&mut parts, env).await?;
        if let Some(OriginalUri(original)) = parts.extensions.get::<OriginalUri>() {
            parts.uri = original.clone();
        }

        let request = WorkerRequest::try_from(Request::from_parts(parts, body))
            .map_err(|error| reply(Err(error)))?;

        Ok(Self {
            env: env.clone(),
            request,
            params,
        })
    }
}

impl<const N: usize> FromRequestParts<Env> for Params<N> {
    type Rejection = Response;

    async fn from_request_parts(
        parts: &mut Parts,
        env: &Env,
    ) -> Result<Self, Response> {
        let values = if N == 0 {
            Vec::new()
        } else {
            Path::<Vec<String>>::from_request_parts(parts, env)
                .await
                .map_err(|_| reply(not_found()))?
                .0
        };
        let params: [String; N] = values.try_into().map_err(|_| reply(not_found()))?;
        if !params.iter().all(|value| valid_parameter(value)) {
            return Err(reply(not_found()));
        }

        Ok(Self(params))
    }
}

pub(crate) fn valid_parameter(value: &str) -> bool {
    !value.is_empty()
        && value.len() <= 512
        && !value
            .chars()
            .any(|ch| ch.is_control() || ch == '/' || ch == '\\')
}
