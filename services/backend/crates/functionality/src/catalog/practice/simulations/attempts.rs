use axum::{Json, extract::State};
use serde_json::{Value, json};

use super::scoring::score;
use atlas_infrastructure::data::store::text;
use atlas_interface::response::Failure;

#[worker::send]
pub async fn grade(
    State(env): State<worker::Env>,
    Json(body): Json<Value>,
) -> atlas_interface::Reply {
    let answers = body["answers"].as_array().ok_or_else(invalid)?;
    validate(answers)?;

    let ids: Vec<_> = answers.iter().map(|a| text(a, "id")).collect();
    let db = atlas_infrastructure::data::store::Store::open(&env)?;
    let rows = db
        .rows(
            "SELECT id, revision, _answer AS answer
             FROM atlas_simulation
             WHERE id IN (SELECT value FROM json_each(?))",
            &[&json!(ids).to_string()],
        )
        .await?;

    Ok(Json(score(answers, &rows)))
}

fn validate(answers: &[Value]) -> Result<(), Failure> {
    let mut ids = std::collections::BTreeSet::new();

    if !(1..=60).contains(&answers.len()) {
        return Err(invalid());
    }

    for answer in answers {
        let id = text(answer, "id");
        let revision = text(answer, "revision");
        let choice = answer.get("choice").ok_or_else(invalid)?;

        if id.is_empty()
            || id.len() > 160
            || revision.is_empty()
            || revision.len() > 160
            || !ids.insert(id)
            || !(choice.is_null()
                || choice.as_str().is_some_and(|s| {
                    s.len() == 1 && s.as_bytes()[0].is_ascii_uppercase()
                }))
        {
            return Err(invalid());
        }
    }

    Ok(())
}

fn invalid() -> Failure {
    Failure(
        400,
        "INVALID_ATTEMPT",
        "Verifique as respostas do simulado.",
    )
}
