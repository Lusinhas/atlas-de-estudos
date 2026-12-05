use axum::Router;
use worker::{Env, Response};

use super::super::support::output;
use crate::features::catalog::lessons;

pub(super) fn router() -> Router<Env> {
    Router::new()
        .merge(records("aulas", false))
        .merge(records("estrategias", true))
        .route(
            "/api/cursos/{slug}",
            read!(db, _query, _page, _size, [slug], {
                output(lessons::outline(&db, slug).await?)
            }),
        )
}

fn records(resource: &str, strategies: bool) -> Router<Env> {
    Router::new()
        .route(
            &format!("/api/{resource}"),
            read!(db, query, page, size, [], {
                Response::from_json(
                    &lessons::list(&db, &query, strategies, page, size).await?,
                )
            }),
        )
        .route(
            &format!("/api/{resource}/{{id}}"),
            read!(db, _query, _page, _size, [id], {
                output(lessons::detail(&db, None, id, strategies).await?)
            }),
        )
        .route(
            &format!("/api/{resource}/{{course}}/{{slug}}"),
            read!(db, _query, _page, _size, [course, slug], {
                output(lessons::detail(&db, Some(course), slug, strategies).await?)
            }),
        )
}
