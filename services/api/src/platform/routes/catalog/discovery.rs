use axum::{Router, routing::get};
use worker::{Env, Response};

use super::super::support::{health, read};
use crate::features::catalog::directory;
use crate::platform::http;

pub(in crate::platform::routes) fn router() -> Router<Env> {
    Router::new()
        .route("/api/health", get(health))
        .route(
            "/api/institutions",
            read(move |(db, _query, _page, _size), []| async move {
                Response::from_json(&directory::institutions(&db).await?)
            }),
        )
        .route(
            "/api/catalog",
            read(move |(db, _query, _page, _size), []| async move {
                Response::from_json(&directory::catalog(&db).await?)
            }),
        )
        .route(
            "/api/dashboard",
            read(move |(db, query, _page, _size), []| async move {
                Response::from_json(&directory::dashboard(&db, &query).await?)
            }),
        )
        .route(
            "/api/search",
            read(move |(db, query, _page, _size), []| async move {
                if query.search().chars().count() < 2 {
                    return http::problem(
                        400,
                        "INVALID_INPUT",
                        "Informe ao menos dois caracteres para pesquisar.",
                    );
                }

                Response::from_json(&directory::search(&db, &query).await?)
            }),
        )
}
