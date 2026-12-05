use serde_json::json;
use sha2::{Digest, Sha256};
use worker::{Response, Result};

use super::grading::Answer;
use super::instrument::Item;
use crate::platform::http;

pub(super) fn version(id: &str, items: &[Item]) -> String {
    let items: Vec<_> = items
        .iter()
        .map(|item| json!([item.public, item.answer, item.explanation, item.choices]))
        .collect();
    format!("{:x}", Sha256::digest(json!([id, items]).to_string()))
}

pub(super) fn grade(
    id: &str,
    version: &str,
    items: &[Item],
    answers: &[Answer],
) -> Result<Response> {
    if answers.len() != items.len() {
        return http::problem(
            400,
            "INVALID_INPUT",
            "Selecione uma alternativa válida para cada questão.",
        );
    }
    let mut correct = 0;
    let mut reviewed = Vec::new();
    for item in items {
        let key = item.public["id"].as_str().unwrap_or_default();
        let mut matches = answers.iter().filter(|answer| answer.id == key);
        let answer = matches
            .next()
            .filter(|answer| item.choices.contains(&answer.choice));
        let Some(answer) = answer.filter(|_| matches.next().is_none()) else {
            return http::problem(
                400,
                "INVALID_INPUT",
                "Selecione uma alternativa válida para cada questão.",
            );
        };
        let hit = answer.choice == item.answer;
        correct += usize::from(hit);
        reviewed.push((key, hit, item));
    }
    let passed = correct >= 2;
    let graded: Vec<_> = reviewed
        .into_iter()
        .map(|(key, hit, item)| {
            let mut value = json!({"id":key,"correct":hit});
            if passed {
                value["answer"] = json!(item.answer);
                if let Some(explanation) = &item.explanation {
                    value["explanation"] = json!(explanation);
                }
            }
            value
        })
        .collect();
    Response::from_json(
        &json!({"lessonId":id,"version":version,"correct":correct,"total":items.len(),"passed":passed,"items":graded}),
    )
}
