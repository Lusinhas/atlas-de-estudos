use axum::{
    Json,
    extract::{Path, RawQuery, State},
};
use worker::{Env, send};

use crate::catalog::bank::facets;
use atlas_infrastructure::data::{cache::Catalog, store::Store};
use atlas_interface::{Reply, params::Params};

pub(crate) use super::content::graded;
pub use super::content::{read as detail, read_all as details};

static FACETS: Catalog = Catalog::new();

#[send]
pub async fn browse(State(env): State<Env>, RawQuery(raw): RawQuery) -> Reply {
    let db = Store::open(&env)?;
    let p = Params::new(raw.as_deref());
    let mut answer = crate::catalog::bank::cards::list(&db, &p, p.page()?).await?;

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
