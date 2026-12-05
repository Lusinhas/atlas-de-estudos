use axum::Router;
use worker::{Env, Response};

use super::super::support::{published, read};
use crate::features::catalog::questions;

pub(super) fn router() -> Router<Env> {
    Router::new()
        .route(
            "/api/questions",
            read(move |(db, query, page, size), []| async move {
                Response::from_json(&questions::list(&db, &query, page, size).await?)
            }),
        )
        .route(
            "/api/questions/{id}",
            read(move |(db, query, _page, _size), [id]| async move {
                let result =
                    questions::contextual(&db, &id, query.get("examId")).await?;

                published(&db, result, &id, "questions").await
            }),
        )
}
