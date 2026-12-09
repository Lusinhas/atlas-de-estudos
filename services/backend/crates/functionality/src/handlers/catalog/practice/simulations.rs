use axum::{
    Json,
    extract::{Path, RawQuery, State},
};
use serde_json::{Value, json};
use worker::{Env, send};

use atlas_infrastructure::data::store::{Store, object, text};
use atlas_interface::{Reply, params::Params, response::Failure};

use crate::{
    queries::catalog::practice::simulations::{draw as sample, keys, revision},
    services::catalog::{
        practice::scoring::{invalid, score, validate},
        questions::graded,
    },
};

#[send]
pub async fn draw(State(env): State<Env>, RawQuery(raw): RawQuery) -> Reply {
    let db = Store::open(&env)?;
    let p = Params::new(raw.as_deref());
    let count = p
        .number("count", 10, 60)
        .map_err(|_| Failure(400, "INVALID_COUNT", "Escolha de 1 a 60 questões."))?;

    Ok(Json(json!({ "items": sample(&db, &p, count).await? })))
}

#[send]
pub async fn read(State(env): State<Env>, Path(id): Path<String>) -> Reply {
    let db = Store::open(&env)?;
    let version = revision(&db, &id).await?;
    let detail = graded(&db, &id).await?;
    let mut result = object(&detail, &["id", "statement", "context", "assets"]);

    result["revision"] = version["revision"].clone();
    result["choices"] = json!(
        detail["choices"]
            .as_array()
            .into_iter()
            .flatten()
            .map(|c| object(c, &["letter", "content", "assetId"]))
            .collect::<Vec<_>>()
    );

    Ok(Json(result))
}

#[send]
pub async fn grade(State(env): State<Env>, Json(body): Json<Value>) -> Reply {
    let answers = body["answers"].as_array().ok_or_else(invalid)?;
    validate(answers)?;

    let ids: Vec<_> = answers.iter().map(|a| text(a, "id")).collect();
    let db = Store::open(&env)?;
    let rows = keys(&db, &ids).await?;

    Ok(Json(score(answers, &rows)))
}
