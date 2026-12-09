use axum::{
    Json,
    extract::{OriginalUri, Path, RawQuery, State},
};
use serde_json::json;
use worker::{Env, send};

use atlas_infrastructure::queries::{Store, field};
use atlas_interface::models::{Failure, Reply, params::Params};

use crate::{
    models::catalog::Collection,
    queries::catalog::writing::works::{library as recent, work},
    queries::library::assets,
};

#[send]
pub async fn browse(
    State(env): State<Env>,
    OriginalUri(uri): OriginalUri,
    RawQuery(raw): RawQuery,
) -> Reply {
    let db = Store::open(&env)?;
    let p = Params::new(raw.as_deref());
    let collection = Collection::from_path(uri.path());
    let mut answer = collection.list(&db, &p, p.page()?).await?;

    if let Some(sql) = collection.facets() {
        answer["facets"] = db.one(sql, &[]).await?;
    }

    Ok(Json(answer))
}

#[send]
pub async fn read(
    State(env): State<Env>,
    OriginalUri(uri): OriginalUri,
    Path(id): Path<String>,
) -> Reply {
    let db = Store::open(&env)?;
    let collection = Collection::from_path(uri.path());
    let mut value = work(&db, &collection, &id).await?;

    if matches!(collection, Collection::Essays) {
        if field(&mut value, "visible") != 1 {
            return Err(Failure::pending());
        }

        let assets = assets::collect(&db, &value).await?;
        value = json!({ "essay": value, "assets": assets });
    }

    Ok(Json(value))
}

#[send]
pub async fn library(State(env): State<Env>) -> Reply {
    let db = Store::open(&env)?;
    let [totals, recent_models, recent_repertoires] = recent(&db).await?;
    let totals = totals.into_iter().next().ok_or_else(Failure::missing)?;

    Ok(Json(json!({
        "counts": totals,
        "recentModels": recent_models,
        "recentRepertoires": recent_repertoires,
    })))
}
