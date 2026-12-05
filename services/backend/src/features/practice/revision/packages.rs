use axum::{
    Json,
    extract::{Path, RawQuery, State},
};
use serde_json::{Value, json};
use worker::{Env, send};

use crate::{
    features::bank::questions,
    platform::{http::Reply, store::Store},
};

#[send]
pub async fn browse(State(env): State<Env>) -> Reply {
    let rows = Store::open(&env)?
        .rows(
            "SELECT * FROM atlas_offline ORDER BY readingMinutes,title",
            &[],
        )
        .await?;

    Ok(Json(json!({ "items": rows })))
}

#[send]
pub async fn read(State(env): State<Env>, Path(id): Path<String>) -> Reply {
    let db = Store::open(&env)?;
    let query = "SELECT json_extract(_study,'$.bankExamples') AS \"@items\"
        FROM atlas_offline WHERE id=?";
    let row = db.one(query, &[&id]).await?;
    let mut lesson = crate::features::study::lessons::detail(&db, &id, None).await?;

    if let Some(study) = lesson["study"].as_object_mut() {
        study.insert("bankExamples".into(), json!([]));

        if let Some(examples) = study.get_mut("examples").and_then(Value::as_array_mut)
        {
            for example in examples {
                let available = row["items"]
                    .as_array()
                    .into_iter()
                    .flatten()
                    .any(|entry| entry["questionId"] == example["questionId"]);

                if !available {
                    example["questionId"] = Value::Null;
                }
            }
        }
    }

    let mut questions = Vec::new();

    for entry in row["items"].as_array().into_iter().flatten() {
        questions.push(
            questions::detail(
                &db,
                crate::platform::store::text(entry, "questionId"),
                None,
            )
            .await?,
        );
    }

    Ok(Json(json!({ "lesson": lesson, "questions": questions })))
}

#[send]
pub async fn reviews(State(env): State<Env>, RawQuery(raw): RawQuery) -> Reply {
    let db = Store::open(&env)?;
    let p = crate::platform::http::params::Params::new(raw.as_deref());
    let id = p.one("questionId").unwrap_or("");
    let candidates = db
        .rows(
            "SELECT q.id,q.title,s.slug skill,s.name skillTitle
        FROM atlas_question q JOIN subjects s ON s.slug=q._topic OR s.slug=q._subject
        JOIN atlas_simulation v ON v.id=q.id WHERE s.slug IN ('fracoes','porcentagem')
        AND (?1='' OR s.slug IN (SELECT _topic FROM atlas_question WHERE id=?1
            UNION SELECT _subject FROM atlas_question WHERE id=?1)) ORDER BY q.id",
            &[id],
        )
        .await?;
    let mut items = Vec::new();

    for skill in ["fracoes", "porcentagem"] {
        let batch: Vec<_> = candidates
            .iter()
            .filter(|x| x["skill"] == skill)
            .take(12)
            .collect();

        if let Some(first) = batch.first() {
            let questions: Vec<_> = batch
                .iter()
                .map(|q| crate::platform::store::object(q, &["id", "title"]))
                .collect();

            items.push(json!({
                "skill": skill,
                "title": first["skillTitle"],
                "questions": questions
            }));
        }
    }

    Ok(Json(json!({ "items": items })))
}
