use axum::{
    Json,
    extract::{Path, State},
};
use serde_json::{Value, json};

use super::{answers, form};
use atlas_interface::{Reply, response::Failure};

#[worker::send]
pub async fn grade(
    State(env): State<worker::Env>,
    Path(id): Path<String>,
    Json(submission): Json<Value>,
) -> Reply {
    let store = atlas_infrastructure::data::store::Store::open(&env)?;
    let form = form::load(&store, &id).await?;

    Ok(Json(report(&form, &submission)?))
}

fn report(form: &Value, submission: &Value) -> Result<Value, Failure> {
    let answers = answers::validate(form, submission)?;
    let correct = answers.iter().filter(|answer| answer.correct).count();
    let passed = correct >= 2;

    let items: Vec<_> = answers
        .iter()
        .map(|answer| answer.feedback(passed))
        .collect();

    Ok(json!({
        "lessonId": form["lessonId"],
        "version": form["version"],
        "items": items,
        "correct": correct,
        "total": answers.len(),
        "passed": passed
    }))
}

#[cfg(test)]
#[path = "../../../../../../tests/assessment/grading.rs"]
mod tests;
