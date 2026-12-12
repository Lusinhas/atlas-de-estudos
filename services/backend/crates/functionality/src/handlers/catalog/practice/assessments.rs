use axum::{
    Json,
    extract::{Path, State},
};
use serde_json::Value;

use atlas_infrastructure::queries::{Store, field};
use atlas_interface::models::Reply;

use crate::services::catalog::practice::{
    form::{load, unavailable},
    grading::report,
};
use worker::Env;

#[worker::send]
pub async fn read(State(env): State<Env>, Path(id): Path<String>) -> Reply {
    let mut form = load(&Store::open(&env)?, &id).await.map_err(|err| {
        if err.1 == "ASSESSMENT_CHANGED" {
            unavailable()
        } else {
            err
        }
    })?;

    for item in form["items"].as_array_mut().unwrap() {
        field(item, "answer");
        field(item, "explanation");
    }

    Ok(Json(form))
}

#[worker::send]
pub async fn grade(
    State(env): State<Env>,
    Path(id): Path<String>,
    Json(submission): Json<Value>,
) -> Reply {
    let store = Store::open(&env)?;
    let form = load(&store, &id).await?;

    Ok(Json(report(&form, &submission)?))
}
