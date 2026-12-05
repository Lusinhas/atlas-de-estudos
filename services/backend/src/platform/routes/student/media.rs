use axum::{
    Router,
    extract::{Path, Request, State, rejection::PathRejection},
    routing::get,
};
use worker::{Env, Request as WorkerRequest, send};

use crate::features::media;
use crate::platform::http::{HttpResult, not_found, respond, valid_parameter};

pub(super) fn router() -> Router<Env> {
    Router::new().route("/assets/{*key}", get(download).head(download))
}

#[send]
async fn download(
    State(env): State<Env>,
    key: Result<Path<String>, PathRejection>,
    request: Request,
) -> HttpResult {
    let Ok(Path(key)) = key else {
        return respond(not_found());
    };
    let encoded_slash = request
        .uri()
        .path()
        .as_bytes()
        .windows(3)
        .any(|part| part.eq_ignore_ascii_case(b"%2f"));

    if encoded_slash || !key.split('/').all(valid_parameter) {
        return respond(not_found());
    }

    let request = WorkerRequest::try_from(request)?;
    respond(media::download(request, &env, &key).await)
}
