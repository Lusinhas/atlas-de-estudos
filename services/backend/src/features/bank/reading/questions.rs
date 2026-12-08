use axum::{
    Json,
    extract::{Path, RawQuery, State},
};
use worker::{Env, send};

use crate::platform::store::Store;
use crate::transport::{Reply, params::Params};

pub(crate) use super::content::graded;
pub use super::content::read as detail;

#[send]
pub async fn browse(State(env): State<Env>, RawQuery(raw): RawQuery) -> Reply {
    let db = Store::open(&env)?;
    let p = Params::new(raw.as_deref());
    let mut answer = crate::features::bank::cards::list(&db, &p, p.page()?).await?;

    answer["facets"] = crate::features::bank::facets::questions(&db).await?;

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
