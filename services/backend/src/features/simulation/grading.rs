use std::collections::HashSet;

use serde::{Deserialize, Serialize};
use serde_json::json;
#[cfg(test)]
use serde_json::{Value, from_value};
use worker::{D1Database, Request, Response, Result};

use super::{ELIGIBLE, MAX_ITEMS, RESERVED, VERSION};
use crate::platform::{
    database::{rows, text},
    http, input,
};

#[derive(Serialize, Deserialize)]
#[serde(deny_unknown_fields)]
struct Attempt {
    answers: Vec<Answer>,
}

#[derive(Serialize, Deserialize)]
#[serde(deny_unknown_fields)]
struct Answer {
    id: String,
    revision: String,
    choice: Option<String>,
}

impl Attempt {
    fn valid(&self) -> bool {
        let mut ids = HashSet::new();
        (1..=MAX_ITEMS as usize).contains(&self.answers.len())
            && self.answers.iter().all(|a| {
                !a.id.is_empty()
                    && a.id.len() <= 128
                    && ids.insert(&a.id)
                    && !a.revision.is_empty()
                    && a.revision.len() <= 64
                    && a.choice.as_ref().is_none_or(|c| {
                        c.len() == 1 && c.bytes().all(|b| b.is_ascii_uppercase())
                    })
            })
    }
}

#[cfg(test)]
pub(crate) fn valid_submission(value: Value) -> bool {
    from_value::<Attempt>(value).is_ok_and(|attempt| attempt.valid())
}

pub async fn grade(db: &D1Database, mut req: Request) -> Result<Response> {
    let attempt: Attempt = match input::json(&mut req, 20_000).await? {
        Ok(value) => value,
        Err(response) => return Ok(response),
    };

    if !attempt.valid() {
        return http::problem(
            400,
            "INVALID_ATTEMPT",
            "As respostas do simulado são inválidas.",
        );
    }

    let sql = format!("WITH {RESERVED}, marked AS (
        SELECT x.key AS position,x.value->>'id' AS id,x.value->>'revision' AS rev,
            x.value->>'choice' AS choice FROM json_each(?) x
        ), current AS (
        SELECT q.id,{VERSION} AS rev,upper(trim(q.answer)) AS answer
        FROM marked m JOIN student_questions q ON q.id=m.id
        LEFT JOIN simulation_versions v ON v.question_id=q.id WHERE {ELIGIBLE}
        ) SELECT json_object('id',m.id,'choice',m.choice,'answer',c.answer,
          'status',CASE WHEN c.id IS NULL THEN 'changed' WHEN m.choice IS NULL THEN 'omitted'
            WHEN m.choice=c.answer THEN 'correct' ELSE 'incorrect' END) AS data
        FROM marked m LEFT JOIN current c ON c.id=m.id AND c.rev=m.rev ORDER BY m.position");
    let data = json!(attempt.answers).to_string();
    let items = rows(db, &sql, &[text(&data)]).await?;
    let total = |status: &str| {
        items
            .iter()
            .filter(|i| i["status"].as_str() == Some(status))
            .count()
    };

    Response::from_json(&json!({
        "correct":total("correct"),"incorrect":total("incorrect"),
        "omitted":total("omitted"),"changed":total("changed"),"items":items
    }))
}
