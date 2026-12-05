use axum::{
    extract::{Request, State},
    http::Method,
    response::Response,
};
use percent_encoding::percent_decode_str;
use worker::{
    Env, Request as WorkerRequest, Response as WorkerResponse, Result as WorkerResult,
    send,
};

use super::{not_found, reply};
use crate::features::{editor, media, simulation, vault};

pub(crate) fn valid_parameter(value: &str) -> bool {
    !value.is_empty()
        && value.len() <= 512
        && !value
            .chars()
            .any(|ch| ch.is_control() || ch == '/' || ch == '\\')
}

#[send]
pub(super) async fn access(State(env): State<Env>, mut request: Request) -> Response {
    if request.method() == Method::HEAD
        && !request.uri().path().starts_with("/api/acervo/")
    {
        *request.method_mut() = Method::GET;
    }

    reply(dispatch(request, &env).await)
}

async fn dispatch(request: Request, env: &Env) -> WorkerResult<WorkerResponse> {
    let decoded = request.uri().path().split('/').skip(2).map(|segment| {
        percent_decode_str(segment)
            .decode_utf8()
            .ok()
            .map(|value| value.into_owned())
    });
    let Some(path): Option<Vec<_>> = decoded.collect() else {
        return not_found();
    };

    if !path.iter().all(|segment| valid_parameter(segment)) {
        return not_found();
    }

    let path: Vec<_> = path.iter().map(String::as_str).collect();
    let request = WorkerRequest::try_from(request)?;

    match path.as_slice() {
        ["admin", tail @ ..] => editor::dispatch(request, env, tail).await,
        ["acervo", tail @ ..] => media::download(request, env, tail).await,
        ["cofres" | "sincronizacao", ..] => vault::dispatch(request, env, &path).await,
        ["simulados", ..] => simulation::dispatch(request, env, &path).await,
        _ => not_found(),
    }
}
