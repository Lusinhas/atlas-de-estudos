use axum::Router;
use worker::{Env, Response};

use super::super::support::{output, read};
use crate::features::catalog::lessons;

pub(super) fn router() -> Router<Env> {
    Router::new()
        .merge(records("lessons", false))
        .merge(records("strategies", true))
        .route(
            "/api/courses/{slug}",
            read(move |(db, _query, _page, _size), [slug]| async move {
                output(lessons::outline(&db, &slug).await?)
            }),
        )
}

fn records(resource: &str, strategies: bool) -> Router<Env> {
    Router::new()
        .route(
            &format!("/api/{resource}"),
            read(move |(db, query, page, size), []| async move {
                Response::from_json(
                    &lessons::list(&db, &query, strategies, page, size).await?,
                )
            }),
        )
        .route(
            &format!("/api/{resource}/{{id}}"),
            read(move |(db, _query, _page, _size), [id]| async move {
                output(lessons::detail(&db, None, &id, strategies).await?)
            }),
        )
        .route(
            &format!("/api/{resource}/{{course}}/{{slug}}"),
            read(
                move |(db, _query, _page, _size), [course, slug]| async move {
                    output(
                        lessons::detail(&db, Some(&course), &slug, strategies).await?,
                    )
                },
            ),
        )
}
