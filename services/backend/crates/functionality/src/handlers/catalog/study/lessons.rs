use axum::{
    Json,
    extract::{OriginalUri, Path, RawQuery, State},
    http::Uri,
};
use worker::{Env, send};

use atlas_infrastructure::{queries::Store, services::cache::Catalog};
use atlas_interface::models::{Reply, params::Params};

use crate::{
    queries::catalog::{facets, study::cards},
    services::catalog::study::lessons::detail,
};

static LESSONS: Catalog = Catalog::new();

static STRATEGIES: Catalog = Catalog::new();

#[send]
pub async fn browse(
    State(env): State<Env>,
    OriginalUri(uri): OriginalUri,
    RawQuery(raw): RawQuery,
) -> Reply {
    let db = Store::open(&env)?;
    let p = Params::new(raw.as_deref());
    let strategy = strategies(&uri);
    let mut result = cards::list(&db, &p, p.page()?, strategy).await?;

    let memo = if strategy { &STRATEGIES } else { &LESSONS };

    result["facets"] = memo.read(&db, || facets::lessons(&db, strategy)).await?;

    Ok(Json(result))
}

#[send]
pub async fn read(
    State(env): State<Env>,
    OriginalUri(uri): OriginalUri,
    Path(id): Path<String>,
) -> Reply {
    let scope = Some(strategies(&uri));

    Ok(Json(detail(&Store::open(&env)?, &id, None, scope).await?))
}

#[send]
pub async fn permalink(
    State(env): State<Env>,
    OriginalUri(uri): OriginalUri,
    Path((course, slug)): Path<(String, String)>,
) -> Reply {
    let scope = Some(strategies(&uri));

    Ok(Json(
        detail(&Store::open(&env)?, &slug, Some(&course), scope).await?,
    ))
}

fn strategies(uri: &Uri) -> bool {
    uri.path().starts_with("/api/strategies")
}
