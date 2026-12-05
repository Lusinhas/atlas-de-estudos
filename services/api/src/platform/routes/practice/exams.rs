use axum::Router;
use worker::{Env, Response};

use super::super::support::output;
use crate::features::catalog::exams;

pub(super) fn router() -> Router<Env> {
    Router::new()
        .route(
            "/api/provas",
            read!(db, query, page, size, [], {
                Response::from_json(&exams::list(&db, &query, page, size).await?)
            }),
        )
        .route(
            "/api/provas/{id}",
            read!(db, _query, page, size, [id], {
                output(exams::detail(&db, id, page, size).await?)
            }),
        )
}
