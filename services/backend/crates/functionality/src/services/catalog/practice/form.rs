use serde_json::{Value, json};
use sha2::Digest;

use atlas_infrastructure::queries::{Store, object, text};
use atlas_interface::models::Failure;

use crate::{
    queries::catalog::practice::assessments::{answer_key, assessment},
    services::catalog::questions::graded,
};
use axum::http::StatusCode;

pub(crate) fn unavailable() -> Failure {
    Failure(
        404,
        "NO_ASSESSMENT",
        "Verificação indisponível para esta aula.",
    )
}

pub(crate) fn changed() -> Failure {
    Failure(
        409,
        "ASSESSMENT_CHANGED",
        "A aferição mudou. Abra-a novamente.",
    )
}

pub(crate) async fn load(db: &Store, id: &str) -> Result<Value, Failure> {
    let row = assessment(db, id)
        .await?
        .into_iter()
        .next()
        .ok_or_else(unavailable)?;
    let input = row["assessment"]
        .as_array()
        .filter(|v| v.len() == 3)
        .ok_or_else(unavailable)?;
    let mut items = Vec::new();

    for (index, source) in input.iter().enumerate() {
        let mut item = if let Some(key) = source["sourceKey"].as_str() {
            from_question(db, key).await?
        } else {
            object(source, &["prompt", "choices", "answer", "explanation"])
        };

        item["id"] = json!((index + 1).to_string());
        items.push(item);
    }

    let hash = sha2::Sha256::digest(serde_json::to_vec(&items).unwrap());

    Ok(json!({
        "lessonId": id,
        "version": format!("{hash:x}"),
        "items": items
    }))
}

async fn from_question(db: &Store, key: &str) -> Result<Value, Failure> {
    let row = answer_key(db, key)
        .await?
        .into_iter()
        .next()
        .ok_or_else(changed)?;
    let q = graded(db, text(&row, "id")).await.map_err(|err| {
        if err.0 == StatusCode::NOT_FOUND {
            changed()
        } else {
            err
        }
    })?;
    let mut item = object(&q, &["statement", "context", "choices", "assets", "answer"]);

    item["questionId"] = q["id"].clone();

    if let Some(explanation) = q["solution"]["why"].as_str() {
        item["explanation"] = json!(explanation);
    }

    Ok(item)
}
