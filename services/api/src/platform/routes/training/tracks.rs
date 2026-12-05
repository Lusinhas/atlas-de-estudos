use axum::Router;
use serde_json::json;
use worker::{Env, Response};

use super::super::support::output;
use crate::features::catalog::training;

pub(super) fn router() -> Router<Env> {
    Router::new()
        .route(
            "/api/treinos",
            read!(db, _query, _page, _size, [], {
                Response::from_json(&json!({"items": training::tracks(&db).await?}))
            }),
        )
        .route(
            "/api/treinos/{id}",
            read!(db, _query, _page, _size, [id], {
                output(training::detail(&db, id).await?)
            }),
        )
        .route(
            "/api/revisoes",
            read!(db, query, _page, _size, [], {
                Response::from_json(
                    &training::reviews(&db, query.get("questao")).await?,
                )
            }),
        )
        .route(
            "/api/offline",
            read!(db, _query, _page, _size, [], {
                output(training::offline(&db, None).await?)
            }),
        )
        .route(
            "/api/offline/{id}",
            read!(db, _query, _page, _size, [id], {
                output(training::offline(&db, Some(id)).await?)
            }),
        )
}
