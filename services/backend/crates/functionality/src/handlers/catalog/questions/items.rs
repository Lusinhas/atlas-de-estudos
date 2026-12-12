use axum::{
    Json,
    extract::{Path, RawQuery, State},
};
use worker::{Env, send};

use atlas_infrastructure::{queries::Store, services::cache::Catalog};
use atlas_interface::models::{Reply, params::Params};

use crate::{
    queries::catalog::{facets, questions::pages},
    services::catalog::questions::detail,
};

static FACETS: Catalog = Catalog::new();

#[send]
pub async fn browse(State(env): State<Env>, RawQuery(raw): RawQuery) -> Reply {
    let db = Store::open(&env)?;
    let p = Params::new(raw.as_deref());
    let mut answer = pages::list(&db, &p, p.page()?).await?;

    if p.one("facets") != Some("0") {
        answer["facets"] = FACETS.read(&db, || facets::questions(&db)).await?;
    }

    Ok(Json(answer))
}

#[send]
pub async fn read(
    State(env): State<Env>,
    Path(id): Path<String>,
    RawQuery(raw): RawQuery,
) -> Reply {
    let p = Params::new(raw.as_deref());
    Ok(Json(
        detail(&Store::open(&env)?, &id, p.one("examId")).await?,
    ))
}
