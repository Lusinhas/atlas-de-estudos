use axum::{Json, extract::State};
use serde_json::{Value, json};

use crate::platform::store::text;
use crate::transport::Error;

#[worker::send]
pub async fn grade(
    State(env): State<worker::Env>,
    Json(body): Json<Value>,
) -> crate::transport::Reply {
    let answers = body["answers"].as_array().ok_or_else(invalid)?;
    validate(answers)?;

    let ids: Vec<_> = answers.iter().map(|a| text(a, "id")).collect();
    let db = crate::platform::store::Store::open(&env)?;
    let rows = db
        .rows(
            "SELECT id,revision,_answer answer FROM atlas_simulation WHERE id
        IN (SELECT value FROM json_each(?))",
            &[&json!(ids).to_string()],
        )
        .await?;

    Ok(Json(score(answers, &rows)))
}

fn validate(answers: &[Value]) -> Result<(), Error> {
    let mut ids = std::collections::BTreeSet::new();

    if !(1..=60).contains(&answers.len()) {
        return Err(invalid());
    }

    for a in answers {
        let id = text(a, "id");
        let rev = text(a, "revision");
        let choice = a.get("choice").ok_or_else(invalid)?;

        if id.is_empty()
            || id.len() > 160
            || rev.is_empty()
            || rev.len() > 160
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

pub fn score(answers: &[Value], source: &[Value]) -> Value {
    let mut result = json!({
        "correct": 0,
        "incorrect": 0,
        "omitted": 0,
        "changed": 0
    });
    let mut items = Vec::new();

    for a in answers {
        let record = source
            .iter()
            .find(|r| r["id"] == a["id"] && r["revision"] == a["revision"]);
        let expected = record.map(|r| &r["answer"]);
        let status = match expected {
            None => "changed",
            Some(_) if a["choice"].is_null() => "omitted",
            Some(key) if *key == a["choice"] => "correct",
            Some(_) => "incorrect",
        };

        result[status] = json!(result[status].as_u64().unwrap() + 1);
        items.push(json!({
            "id": a["id"],
            "choice": a["choice"],
            "answer": expected,
            "status": status
        }));
    }

    result["items"] = items.into();

    result
}

fn invalid() -> Error {
    Error(
        axum::http::StatusCode::BAD_REQUEST,
        "INVALID_ATTEMPT",
        "Verifique as respostas do simulado.",
    )
}
