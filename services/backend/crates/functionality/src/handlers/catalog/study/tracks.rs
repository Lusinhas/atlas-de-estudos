use axum::{
    Json,
    extract::{Path, State},
};
use serde_json::{Value, json};
use worker::{Env, send};

use atlas_infrastructure::queries::{Store, text};
use atlas_interface::models::Reply;

use crate::{
    queries::catalog::study::tracks,
    services::catalog::study::{courses, schedule::arrange},
};

#[send]
pub async fn browse(State(env): State<Env>) -> Reply {
    Ok(Json(
        json!({ "items": tracks::all(&Store::open(&env)?).await? }),
    ))
}

#[send]
pub async fn read(State(env): State<Env>, Path(id): Path<String>) -> Reply {
    let db = Store::open(&env)?;
    let track = tracks::track(&db, &id).await?;
    let id = text(&track, "id");
    let course = courses::detail(&db, text(&track, "slug")).await.ok();
    let mut stages = tracks::stages(&db, id).await?;
    let items = tracks::items(&db, id).await?;

    for s in &mut stages {
        s["items"] = arrange(s, course.as_ref().unwrap_or(&Value::Null), &items).into();
    }

    Ok(Json(json!({ "track": track, "stages": stages })))
}

#[send]
pub async fn surprise(State(env): State<Env>, Path(course): Path<String>) -> Reply {
    let db = Store::open(&env)?;
    let items = tracks::surprise(&db, &course).await?;

    Ok(Json(json!({ "items": items })))
}
