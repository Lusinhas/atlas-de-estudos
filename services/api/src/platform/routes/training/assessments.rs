use axum::{
    Router,
    extract::{Path, Request, State},
    http::Method,
    response::Response,
    routing::get,
};
use worker::{Env, Request as WorkerRequest, Response as WorkerResponse, Result, send};

use super::super::support::read;
use crate::features::catalog::assessment;
use crate::platform::http;

pub(super) fn router() -> Router<Env> {
    Router::new()
        .route("/api/assessments/{id}", get(instrument).post(instrument))
        .route(
            "/api/surprise-training/{course}",
            read(move |(db, _query, _page, _size), [course]| async move {
                WorkerResponse::from_json(&assessment::surprise(&db, &course).await?)
            }),
        )
}

#[send]
async fn instrument(
    State(env): State<Env>,
    Path(id): Path<String>,
    mut request: Request,
) -> Response {
    if !http::valid_parameter(&id) {
        return http::reply(http::not_found());
    }

    if request.method() == Method::HEAD {
        *request.method_mut() = Method::GET;
    }

    http::reply(evaluate(request, &env, &id).await)
}

async fn evaluate(request: Request, env: &Env, id: &str) -> Result<WorkerResponse> {
    assessment::route(WorkerRequest::try_from(request)?, &env.d1("DB")?, id).await
}
