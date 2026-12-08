use axum::{
    Json,
    extract::{Path, State},
};
use serde_json::{Value, json};
use worker::{Env, send};

use atlas_infrastructure::data::store::Store;
use atlas_interface::Reply;

#[send]
pub(super) async fn browse(State(env): State<Env>) -> Reply {
    let rows = Store::open(&env)?
        .rows(
            "SELECT * FROM atlas_offline ORDER BY readingMinutes,title",
            &[],
        )
        .await?;

    Ok(Json(json!({ "items": rows })))
}

#[send]
pub(super) async fn read(State(env): State<Env>, Path(id): Path<String>) -> Reply {
    let db = Store::open(&env)?;
    let query = "SELECT json_extract(_study,'$.bankExamples') AS \"@items\"
        FROM atlas_offline WHERE id=?";
    let row = db.one(query, &[&id]).await?;
    let mut lesson =
        crate::catalog::study::lessons::detail(&db, &id, None, None).await?;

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
            crate::catalog::bank::questions::detail(
                &db,
                atlas_infrastructure::data::store::text(entry, "questionId"),
                None,
            )
            .await?,
        );
    }

    Ok(Json(json!({ "lesson": lesson, "questions": questions })))
}
