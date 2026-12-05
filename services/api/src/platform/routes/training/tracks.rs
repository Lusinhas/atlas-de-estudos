use axum::Router;
use serde_json::json;
use worker::{Env, Response, Result};

use super::super::support::{Context, output, read, read_path};
use crate::features::catalog::training;

pub(super) fn router() -> Router<Env> {
    Router::new()
        .route("/training", read(tracks))
        .route("/training/{id}", read_path(detail))
        .route("/reviews", read(reviews))
        .route("/offline", read(offline))
        .route("/offline/{id}", read_path(offline_lesson))
}

async fn tracks(context: Context) -> Result<Response> {
    Response::from_json(&json!({"items": training::tracks(&context.db).await?}))
}

async fn detail(context: Context, [id]: [String; 1]) -> Result<Response> {
    output(training::detail(&context.db, &id).await?)
}

async fn reviews(context: Context) -> Result<Response> {
    let id = context.query.get("questionId");

    Response::from_json(&training::reviews(&context.db, id).await?)
}

async fn offline(context: Context) -> Result<Response> {
    output(training::offline(&context.db, None).await?)
}

async fn offline_lesson(context: Context, [id]: [String; 1]) -> Result<Response> {
    output(training::offline(&context.db, Some(&id)).await?)
}
