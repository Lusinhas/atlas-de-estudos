use crate::features::catalog::questions;
use crate::features::catalog::support::PUBLISHED;
use crate::platform::database::{one, text};
use serde_json::{Value, json};
use worker::{D1Database, Result};

pub(super) const JOINS: &str =
    "lessons l JOIN lesson_studies s ON s.source_key=l.source_key";
pub const ELIGIBLE: &str = "q.kind='objetiva' AND q.answer IN ('A','B','C','D','E')
    AND json_type(q.metadata,'$.keyDisputed') IS NOT 'true'
    AND json_type(q.metadata,'$.transcription.keyDisputed') IS NOT 'true'
    AND (SELECT count(*) BETWEEN 2 AND 5 AND max(ch.letter=q.answer)=1
      AND min(ch.letter IN ('A','B','C','D','E') AND (
        json_array_length(ch.content)>0 OR EXISTS(SELECT 1 FROM assets a WHERE a.id=ch.asset_id)))
      FROM question_choices ch WHERE ch.question_id=q.id)=1";

pub(super) struct Item {
    pub(super) public: Value,
    pub(super) answer: String,
    pub(super) choices: Vec<String>,
    pub(super) explanation: Option<String>,
}

async fn item(db: &D1Database, value: &Value, number: usize) -> Result<Option<Item>> {
    let id = number.to_string();
    if let Some(source) = value["sourceKey"].as_str() {
        let sql = format!(
            "SELECT json_quote(q.id) AS data FROM student_questions q WHERE q.source_key=? AND {ELIGIBLE}"
        );
        let Some(Value::String(key)) = one(db, &sql, &[text(source)]).await? else {
            return Ok(None);
        };
        let Some(question) = questions::detail(db, &key).await? else {
            return Ok(None);
        };
        let choices = question["choices"]
            .as_array()
            .into_iter()
            .flatten()
            .filter_map(|choice| choice["letter"].as_str().map(str::to_owned))
            .collect();
        let public = json!({"id":id,"questionId":question["id"],"statement":question["statement"],
          "context":question["context"],"assets":question["assets"],"choices":question["choices"]});
        return Ok(Some(Item {
            public,
            answer: question["answer"].as_str().unwrap_or_default().to_owned(),
            choices,
            explanation: None,
        }));
    }

    let (Some(prompt), Some(options), Some(answer)) = (
        value["prompt"].as_str(),
        value["choices"].as_array(),
        value["answer"].as_str(),
    ) else {
        return Ok(None);
    };
    if !(2..=5).contains(&options.len())
        || options.iter().any(|option| !option.is_string())
    {
        return Ok(None);
    }
    let choices: Vec<_> = (0..options.len())
        .map(|index| char::from(b'A' + index as u8).to_string())
        .collect();
    if !choices.iter().any(|letter| letter == answer) {
        return Ok(None);
    }
    Ok(Some(Item {
        public: json!({"id":id,"prompt":prompt,"choices":options}),
        answer: answer.to_owned(),
        choices,
        explanation: value["explanation"].as_str().map(str::to_owned),
    }))
}

pub(super) async fn load(db: &D1Database, id: &str) -> Result<Option<Vec<Item>>> {
    let sql = format!(
        "SELECT s.document->'$.assessment' AS data FROM {JOINS}
        WHERE {PUBLISHED} AND l.id=? AND json_array_length(s.document,'$.assessment')=3"
    );
    let Some(values) = one(db, &sql, &[text(id)]).await? else {
        return Ok(None);
    };
    let Some(values) = values.as_array().filter(|values| values.len() == 3) else {
        return Ok(None);
    };
    let mut items = Vec::with_capacity(3);

    for (index, value) in values.iter().enumerate() {
        let Some(item) = item(db, value, index + 1).await? else {
            return Ok(None);
        };
        items.push(item);
    }

    Ok(Some(items))
}
