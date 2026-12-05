use axum::Router;
use serde_json::json;
use worker::{Env, Response};

use super::super::support::{output, read};
use crate::features::catalog::training;

pub(super) fn router() -> Router<Env> {
    Router::new()
        .route(
            "/api/treinos",
            read(move |(db, _query, _page, _size), []| async move {
                Response::from_json(&json!({"items": training::tracks(&db).await?}))
            }),
        )
        .route(
            "/api/treinos/{id}",
            read(move |(db, _query, _page, _size), [id]| async move {
                output(training::detail(&db, &id).await?)
            }),
        )
        .route(
            "/api/revisoes",
            read(move |(db, query, _page, _size), []| async move {
                Response::from_json(
                    &training::reviews(&db, query.get("questao")).await?,
                )
            }),
        )
        .route(
            "/api/offline",
            read(move |(db, _query, _page, _size), []| async move {
                output(training::offline(&db, None).await?)
            }),
        )
        .route(
            "/api/offline/{id}",
            read(move |(db, _query, _page, _size), [id]| async move {
                output(training::offline(&db, Some(&id)).await?)
            }),
        )
}
