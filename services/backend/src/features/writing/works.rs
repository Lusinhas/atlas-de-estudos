use axum::{
    Json,
    extract::{OriginalUri, Path, RawQuery, State},
};
use serde_json::json;
use worker::{Env, send};

use crate::platform::{
    http::{Reply, params::Params},
    store::Store,
};

pub use super::collection::Collection;

#[send]
pub async fn browse(
    State(env): State<Env>,
    OriginalUri(uri): OriginalUri,
    RawQuery(raw): RawQuery,
) -> Reply {
    let p = Params::new(raw.as_deref());
    Ok(Json(
        Collection::from_path(uri.path())
            .list(&Store::open(&env)?, &p, p.page()?)
            .await?,
    ))
}

#[send]
pub async fn read(
    State(env): State<Env>,
    OriginalUri(uri): OriginalUri,
    Path(id): Path<String>,
) -> Reply {
    let db = Store::open(&env)?;
    let collection = Collection::from_path(uri.path());
    let sql = match collection {
        Collection::Repertoires => {
            "SELECT * FROM atlas_repertoire
            WHERE id=?1 OR slug=?1"
        }
        Collection::Models => {
            "SELECT m.*,r.content AS \"@content\",
            r.comments AS \"@comments\" FROM atlas_model m
            JOIN essay_models r ON r.id=m.id
            WHERE m.id=?1 OR m.slug=?1 OR m.urlSlug=?1"
        }
        Collection::Essays => {
            "SELECT e.*,p.context AS \"@context\",e._visible AS visible
            FROM atlas_essay e JOIN essay_prompts p ON p.id=e.id
            WHERE e.id=?1 OR e.slug=?1"
        }
    };
    let mut value = db.one(sql, &[&id]).await?;

    if matches!(collection, Collection::Essays) {
        if crate::platform::store::field(&mut value, "visible") != 1 {
            return Err(crate::platform::http::Error::pending());
        }

        let assets = crate::features::media::collect(&db, &value).await?;
        value = json!({ "essay": value, "assets": assets });
    }

    Ok(Json(value))
}

#[send]
pub async fn library(State(env): State<Env>) -> Reply {
    let db = Store::open(&env)?;
    let p = Params::default();
    let models = Collection::Models.list(&db, &p, (1, 6)).await?;
    let reps = Collection::Repertoires.list(&db, &p, (1, 6)).await?;
    let prompts = db
        .one("SELECT count(*) n FROM atlas_essay WHERE _visible", &[])
        .await?;

    Ok(Json(json!({
        "counts": {
            "models": models["total"],
            "prompts": prompts["n"],
            "repertoires": reps["total"]
        },
        "recentModels": models["items"],
        "recentRepertoires": reps["items"]
    })))
}
