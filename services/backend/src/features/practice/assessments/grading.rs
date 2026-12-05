use axum::{
    Json,
    extract::{Path, State},
};
use serde_json::json;

use super::form;
use crate::platform::{
    http::Error,
    store::{field, text},
};

#[worker::send]
pub async fn grade(
    State(env): State<worker::Env>,
    Path(id): Path<String>,
    Json(body): Json<serde_json::Value>,
) -> crate::platform::http::Reply {
    let form = form::load(&crate::platform::store::Store::open(&env)?, &id).await?;
    let answers = body["answers"].as_array().ok_or_else(Error::input)?;
    if body["version"].as_str().is_none() || answers.len() != 3 {
        return Err(Error::input());
    }
    if body["version"] != form["version"] {
        return Err(Error(
            axum::http::StatusCode::CONFLICT,
            "ASSESSMENT_CHANGED",
            "A aferição mudou. Abra-a novamente.",
        ));
    }
    let mut seen = std::collections::BTreeSet::new();
    let mut correct = 0;
    let mut items = Vec::new();
    for a in answers {
        let item = form["items"]
            .as_array()
            .unwrap()
            .iter()
            .find(|i| i["id"] == a["id"])
            .ok_or_else(Error::input)?;
        let choice = text(a, "choice");
        let len = item["choices"].as_array().map_or(0, Vec::len);
        if !seen.insert(text(a, "id"))
            || choice.len() != 1
            || choice.as_bytes()[0]
                .checked_sub(b'A')
                .is_none_or(|index| usize::from(index) >= len)
        {
            return Err(Error::input());
        }
        let hit = item["answer"] == a["choice"];
        correct += u32::from(hit);
        let mut score = json!({"id":a["id"],"correct":hit,"answer":item["answer"]});
        if !item["explanation"].is_null() {
            score["explanation"] = item["explanation"].clone();
        }
        items.push(score);
    }
    if correct < 2 {
        for row in &mut items {
            field(row, "answer");
            field(row, "explanation");
        }
    }
    Ok(Json(
        json!({"lessonId":id,"version":form["version"],"items":items,
        "correct":correct,"total":3,"passed":correct>=2}),
    ))
}
