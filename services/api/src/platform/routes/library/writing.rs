use axum::Router;
use worker::{Env, Response};

use super::super::support::{output, published};
use crate::features::catalog::writing::{self, Kind};

pub(super) fn router() -> Router<Env> {
    Router::new()
        .merge(records("redacoes", Kind::Prompt))
        .merge(records("modelos", Kind::Model))
        .merge(records("repertorios", Kind::Repertoire))
        .route(
            "/api/biblioteca-redacoes",
            read!(db, query, _page, _size, [], {
                Response::from_json(&writing::library(&db, &query).await?)
            }),
        )
}

fn records(resource: &str, kind: Kind) -> Router<Env> {
    Router::new()
        .route(
            &format!("/api/{resource}"),
            read!(db, query, page, size, [], {
                Response::from_json(
                    &writing::list(&db, kind, &query, page, size).await?,
                )
            }),
        )
        .route(
            &format!("/api/{resource}/{{id}}"),
            read!(db, _query, _page, _size, [id], {
                let result = writing::detail(&db, kind, id).await?;

                if matches!(kind, Kind::Prompt) {
                    published(&db, result, id, "essay_prompts").await
                } else {
                    output(result)
                }
            }),
        )
}
