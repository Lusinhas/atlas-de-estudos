use axum::{
    Json,
    extract::{Path, State},
};
use serde_json::{Value, json};
use worker::{Env, send};

use crate::queries::notebook::offline::packages;
use crate::services::catalog::{questions, study::lessons};
use atlas_infrastructure::queries::{Store, text};
use atlas_interface::models::Reply;

#[send]
pub(crate) async fn browse(State(env): State<Env>) -> Reply {
    let rows = packages::list(&Store::open(&env)?).await?;

    Ok(Json(json!({ "items": rows })))
}

#[send]
pub(crate) async fn read(State(env): State<Env>, Path(id): Path<String>) -> Reply {
    let db = Store::open(&env)?;
    let row = packages::examples(&db, &id).await?;
    let mut lesson = lessons::detail(&db, &id, None, None).await?;
    let items: Vec<&Value> = row["items"].as_array().into_iter().flatten().collect();

    if let Some(study) = lesson["study"].as_object_mut() {
        study.insert("bankExamples".into(), json!([]));

        if let Some(examples) = study.get_mut("examples").and_then(Value::as_array_mut)
        {
            hide(examples, &items);
        }
    }

    let ids: Vec<&str> = items
        .iter()
        .map(|entry| text(entry, "questionId"))
        .collect();
    let questions = questions::details(&db, &ids).await?;

    Ok(Json(json!({ "lesson": lesson, "questions": questions })))
}

fn hide(examples: &mut [Value], items: &[&Value]) {
    for example in examples {
        let available = items
            .iter()
            .any(|entry| entry["questionId"] == example["questionId"]);

        if !available {
            example["questionId"] = Value::Null;
        }
    }
}
