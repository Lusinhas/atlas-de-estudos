use axum::Router;
use worker::{Env, Response, Result};

use super::super::support::{Context, output, read, read_path};
use crate::features::catalog::lessons;

pub(super) fn router() -> Router<Env> {
    Router::new()
        .nest("/lessons", records::<false>())
        .nest("/strategies", records::<true>())
        .route("/courses/{slug}", read_path(outline))
}

fn records<const STRATEGIES: bool>() -> Router<Env> {
    Router::new()
        .route("/", read(list::<STRATEGIES>))
        .route("/{id}", read_path(detail::<STRATEGIES>))
        .route("/{course}/{slug}", read_path(course_lesson::<STRATEGIES>))
}

async fn outline(context: Context, [slug]: [String; 1]) -> Result<Response> {
    output(lessons::outline(&context.db, &slug).await?)
}

async fn list<const STRATEGIES: bool>(context: Context) -> Result<Response> {
    let Context {
        db,
        query,
        page,
        page_size,
    } = context;
    let items = lessons::list(&db, &query, STRATEGIES, page, page_size).await?;

    Response::from_json(&items)
}

async fn detail<const STRATEGIES: bool>(
    context: Context,
    [id]: [String; 1],
) -> Result<Response> {
    output(lessons::detail(&context.db, None, &id, STRATEGIES).await?)
}

async fn course_lesson<const STRATEGIES: bool>(
    context: Context,
    [course, slug]: [String; 2],
) -> Result<Response> {
    output(lessons::detail(&context.db, Some(&course), &slug, STRATEGIES).await?)
}
