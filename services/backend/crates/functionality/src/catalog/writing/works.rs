use axum::{
    Json,
    extract::{OriginalUri, Path, RawQuery, State},
};
use serde_json::json;
use worker::{Env, send};

use atlas_infrastructure::data::store::Store;
use atlas_interface::{Reply, params::Params};

pub use super::collection::Collection;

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
    let sql = match collection {
        Collection::Repertoires => {
            "
                SELECT *
                FROM atlas_repertoire
                WHERE id = ?1 OR slug = ?1
            "
        }
        Collection::Models => {
            r#"
                SELECT m.*, r.content AS "@content", r.comments AS "@comments"
                FROM atlas_model m
                JOIN essay_models r ON r.id = m.id
                WHERE m.id = ?1 OR m.slug = ?1 OR m.urlSlug = ?1
            "#
        }
        Collection::Essays => {
            r#"
                SELECT e.*, p.context AS "@context", e._visible AS visible
                FROM atlas_essay e
                JOIN essay_prompts p ON p.id = e.id
                WHERE e.id = ?1 OR e.slug = ?1
            "#
        }
    };
    let mut value = db.one(sql, &[&id]).await?;

    if matches!(collection, Collection::Essays) {
        if atlas_infrastructure::data::store::field(&mut value, "visible") != 1 {
            return Err(atlas_interface::response::Failure::pending());
        }

        let assets = crate::library::media::collect(&db, &value).await?;
        value = json!({ "essay": value, "assets": assets });
    }

    Ok(Json(value))
}

#[send]
pub async fn library(State(env): State<Env>) -> Reply {
    let db = Store::open(&env)?;
    let (model, model_order) = Collection::Models.source();
    let (repertoire, repertoire_order) = Collection::Repertoires.source();
    let counts = "SELECT
        (SELECT count(*) FROM atlas_model) AS models,
        (SELECT count(*) FROM atlas_essay WHERE _visible) AS prompts,
        (SELECT count(*) FROM atlas_repertoire) AS repertoires";
    let models = format!("SELECT * FROM {model} ORDER BY {model_order} LIMIT 6");
    let repertoires =
        format!("SELECT * FROM {repertoire} ORDER BY {repertoire_order} LIMIT 6");
    let [totals, recent_models, recent_repertoires] = db
        .batch([(counts, &[]), (&models, &[]), (&repertoires, &[])])
        .await?;
    let totals = totals
        .into_iter()
        .next()
        .ok_or_else(atlas_interface::response::Failure::missing)?;

    Ok(Json(json!({
        "counts": totals,
        "recentModels": recent_models,
        "recentRepertoires": recent_repertoires,
    })))
}
