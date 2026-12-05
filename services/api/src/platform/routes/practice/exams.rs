use axum::Router;
use worker::{Env, Response, Result};

use super::super::support::{Context, output, read, read_path};
use crate::features::catalog::exams;

pub(super) fn router() -> Router<Env> {
    Router::new()
        .route("/exams", read(list))
        .route("/exams/{id}", read_path(detail))
}

async fn list(context: Context) -> Result<Response> {
    let Context {
        db,
        query,
        page,
        page_size,
    } = context;

    Response::from_json(&exams::list(&db, &query, page, page_size).await?)
}

async fn detail(context: Context, [id]: [String; 1]) -> Result<Response> {
    output(exams::detail(&context.db, &id, context.page, context.page_size).await?)
}
