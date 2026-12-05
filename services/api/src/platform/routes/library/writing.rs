use axum::Router;
use worker::{Env, Response, Result};

use super::super::support::{Context, output, published, read, read_path};
use crate::features::catalog::writing::{self, Kind};

pub(super) fn router() -> Router<Env> {
    Router::new()
        .nest("/essays", records(Kind::Prompt))
        .nest("/models", records(Kind::Model))
        .nest("/repertoires", records(Kind::Repertoire))
        .route("/essay-library", read(library))
}

fn records(kind: Kind) -> Router<Env> {
    Router::new()
        .route("/", read(move |context| list(context, kind)))
        .route(
            "/{id}",
            read_path(move |context, [id]| detail(context, kind, id)),
        )
}

async fn library(context: Context) -> Result<Response> {
    Response::from_json(&writing::library(&context.db, &context.query).await?)
}

async fn list(context: Context, kind: Kind) -> Result<Response> {
    let Context {
        db,
        query,
        page,
        page_size,
    } = context;

    Response::from_json(&writing::list(&db, kind, &query, page, page_size).await?)
}

async fn detail(context: Context, kind: Kind, id: String) -> Result<Response> {
    let item = writing::detail(&context.db, kind, &id).await?;

    if matches!(kind, Kind::Prompt) {
        published(&context.db, item, &id, "essay_prompts").await
    } else {
        output(item)
    }
}
