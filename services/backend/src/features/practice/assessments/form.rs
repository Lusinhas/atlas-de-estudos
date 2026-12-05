use axum::extract::{Path, State};
use serde_json::{Value, json};
use sha2::Digest;

use crate::platform::{
    http::Error,
    store::{Store, field, object},
};

pub fn unavailable() -> Error {
    Error(
        axum::http::StatusCode::NOT_FOUND,
        "NO_ASSESSMENT",
        "Verificação indisponível para esta aula.",
    )
}

#[worker::send]
pub async fn read(
    State(env): State<worker::Env>,
    Path(id): Path<String>,
) -> crate::platform::http::Reply {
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

    Ok(axum::Json(form))
}

pub async fn load(db: &Store, id: &str) -> Result<Value, Error> {
    let row = db
        .rows(
            "SELECT json_extract(s.document,'$.assessment') AS \"@assessment\"
        FROM atlas_lesson l JOIN lesson_studies s ON s.source_key IN (l.slug,l._source)
        WHERE l.id=?",
            &[id],
        )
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

async fn from_question(db: &Store, key: &str) -> Result<Value, Error> {
    let row = db
        .rows("SELECT id FROM atlas_answer_key WHERE sourceKey=?", &[key])
        .await?
        .into_iter()
        .next()
        .ok_or_else(super::changed)?;
    let q = crate::features::bank::questions::graded(
        db,
        crate::platform::store::text(&row, "id"),
    )
    .await
    .map_err(|err| {
        if err.0 == axum::http::StatusCode::NOT_FOUND {
            super::changed()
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
