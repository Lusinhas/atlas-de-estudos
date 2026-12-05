use axum::{Router, response::Response, routing::get};
use worker::{Env, Request as WorkerRequest, Response as WorkerResponse, Result, send};

use super::super::support::{Context, read_path};
use crate::features::catalog::assessment;
use crate::platform::http::{Call, reply};

pub(super) fn router() -> Router<Env> {
    Router::new()
        .route("/assessments/{id}", get(instrument).post(instrument))
        .route("/surprise-training/{course}", read_path(surprise))
}

async fn surprise(context: Context, [course]: [String; 1]) -> Result<WorkerResponse> {
    WorkerResponse::from_json(&assessment::surprise(&context.db, &course).await?)
}

#[send]
async fn instrument(
    Call {
        env,
        request,
        params: [id],
    }: Call<1>,
) -> Response {
    reply(evaluate(request, &env, &id).await)
}

async fn evaluate(
    request: WorkerRequest,
    env: &Env,
    id: &str,
) -> Result<WorkerResponse> {
    assessment::route(request, &env.d1("DB")?, id).await
}
