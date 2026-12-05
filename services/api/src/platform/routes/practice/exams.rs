use axum::Router;
use worker::{Env, Response};

use super::super::support::{output, read};
use crate::features::catalog::exams;

pub(super) fn router() -> Router<Env> {
    Router::new()
        .route(
            "/api/provas",
            read(move |(db, query, page, size), []| async move {
                Response::from_json(&exams::list(&db, &query, page, size).await?)
            }),
        )
        .route(
            "/api/provas/{id}",
            read(move |(db, _query, page, size), [id]| async move {
                output(exams::detail(&db, &id, page, size).await?)
            }),
        )
}
