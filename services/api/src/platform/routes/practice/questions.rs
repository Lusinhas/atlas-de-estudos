use axum::Router;
use worker::{Env, Response, Result};

use super::super::support::{Context, published, read, read_path};
use crate::features::catalog::questions;

pub(super) fn router() -> Router<Env> {
    Router::new()
        .route("/questions", read(list))
        .route("/questions/{id}", read_path(detail))
}

async fn list(context: Context) -> Result<Response> {
    let Context {
        db,
        query,
        page,
        page_size,
    } = context;

    Response::from_json(&questions::list(&db, &query, page, page_size).await?)
}

async fn detail(context: Context, [id]: [String; 1]) -> Result<Response> {
    let exam = context.query.get("examId");
    let item = questions::contextual(&context.db, &id, exam).await?;

    published(&context.db, item, &id, "questions").await
}
