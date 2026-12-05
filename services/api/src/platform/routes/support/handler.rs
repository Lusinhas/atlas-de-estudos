use std::future::Future;

use axum::{
    extract::{Path, RawQuery, State},
    routing::{MethodRouter, get},
};
use worker::{Env, Response, Result, send::SendFuture};

use super::validation::{Context, context};
use crate::platform::http::{not_found, reply, valid_parameter};

pub(in crate::platform::routes) fn read<const N: usize, F, R>(
    action: F,
) -> MethodRouter<Env>
where
    F: Fn(Context, [String; N]) -> R + Clone + Send + Sync + 'static,
    R: Future<Output = Result<Response>> + 'static,
{
    get(
        move |State(env): State<Env>,
              RawQuery(raw): RawQuery,
              path: Option<Path<Vec<String>>>| {
            let action = action.clone();
            SendFuture::new(async move {
                let params = path.map(|path| path.0).unwrap_or_default();
                reply(dispatch(env, raw, params, action).await)
            })
        },
    )
}

async fn dispatch<const N: usize, F, R>(
    env: Env,
    raw: Option<String>,
    params: Vec<String>,
    action: F,
) -> Result<Response>
where
    F: FnOnce(Context, [String; N]) -> R,
    R: Future<Output = Result<Response>>,
{
    let Ok(params) = <[String; N]>::try_from(params) else {
        return not_found();
    };
    if !params.iter().all(|value| valid_parameter(value)) {
        return not_found();
    }

    match context(&env, raw)? {
        Ok(context) => action(context, params).await,
        Err(response) => Ok(response),
    }
}
