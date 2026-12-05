use axum::Router;
use worker::{Env, Response};

use super::super::support::published;
use crate::features::catalog::questions;

pub(super) fn router() -> Router<Env> {
    Router::new()
        .route(
            "/api/questoes",
            read!(db, query, page, size, [], {
                Response::from_json(&questions::list(&db, &query, page, size).await?)
            }),
        )
        .route(
            "/api/questoes/{id}",
            read!(db, query, _page, _size, [id], {
                let result =
                    questions::contextual(&db, id, query.get("caderno")).await?;

                published(&db, result, id, "questions").await
            }),
        )
}
