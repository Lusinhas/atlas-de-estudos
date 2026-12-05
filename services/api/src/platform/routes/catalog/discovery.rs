use axum::{Router, routing::get};
use worker::{Env, Response};

use super::super::support::health;
use crate::features::catalog::directory;

pub(in crate::platform::routes) fn router() -> Router<Env> {
    Router::new()
        .route("/api/saude", get(health))
        .route(
            "/api/instituicoes",
            read!(db, _query, _page, _size, [], {
                Response::from_json(&directory::institutions(&db).await?)
            }),
        )
        .route(
            "/api/catalogo",
            read!(db, _query, _page, _size, [], {
                Response::from_json(&directory::catalog(&db).await?)
            }),
        )
        .route(
            "/api/painel",
            read!(db, query, _page, _size, [], {
                Response::from_json(&directory::dashboard(&db, &query).await?)
            }),
        )
        .route(
            "/api/busca",
            read!(db, query, _page, _size, [], {
                if query.search().chars().count() < 2 {
                    return crate::platform::http::problem(
                        400,
                        "INVALID_INPUT",
                        "Informe ao menos dois caracteres para pesquisar.",
                    );
                }

                Response::from_json(&directory::search(&db, &query).await?)
            }),
        )
}
