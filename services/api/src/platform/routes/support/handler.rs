use std::future::Future;

use axum::{
    extract::{RawQuery, State},
    routing::{MethodRouter, get},
};
use worker::{Env, Response, Result, send::SendFuture};

use super::validation::{Context, context};
use crate::platform::http::{Params, reply};

pub(in crate::platform::routes) fn read<F, R>(action: F) -> MethodRouter<Env>
where
    F: Fn(Context) -> R + Clone + Send + Sync + 'static,
    R: Future<Output = Result<Response>> + 'static,
{
    read_path(move |context, []| action(context))
}

pub(in crate::platform::routes) fn read_path<const N: usize, F, R>(
    action: F,
) -> MethodRouter<Env>
where
    F: Fn(Context, [String; N]) -> R + Clone + Send + Sync + 'static,
    R: Future<Output = Result<Response>> + 'static,
{
    get(
        move |State(env): State<Env>,
              RawQuery(raw): RawQuery,
              Params(params): Params<N>| {
            let action = action.clone();
            SendFuture::new(
                async move { reply(dispatch(env, raw, params, action).await) },
            )
        },
    )
}

async fn dispatch<const N: usize, F, R>(
    env: Env,
    raw: Option<String>,
    params: [String; N],
    action: F,
) -> Result<Response>
where
    F: FnOnce(Context, [String; N]) -> R,
    R: Future<Output = Result<Response>>,
{
    match context(&env, raw)? {
        Ok(context) => action(context, params).await,
        Err(response) => Ok(response),
    }
}
