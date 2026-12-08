use serde_json::{Map, Value};

use crate::transport::response::{Failure, Result};

pub(crate) const LETTERS: [&str; 5] = ["A", "B", "C", "D", "E"];

const FIELDS: [&str; 4] = ["prompt", "choices", "answer", "explanation"];

const MESSAGE: &str = "Confira a pergunta rápida: enunciado de até 500 caracteres, \
    de 2 a 5 alternativas com letras de A em diante e até 200 caracteres, \
    resposta entre essas letras e explicação de até 1.000 caracteres.";

pub(crate) fn validate(check: &Value) -> Result<()> {
    if check.is_null() || shaped(check) {
        return Ok(());
    }

    Err(Failure(400, "INVALID_INPUT", MESSAGE))
}

pub(crate) fn document(raw: &Value) -> Result<()> {
    let parsed = raw
        .as_str()
        .and_then(|text| serde_json::from_str::<Value>(text).ok());

    match parsed {
        Some(Value::Object(fields)) => {
            validate(fields.get("check").unwrap_or(&Value::Null))
        }
        _ => Ok(()),
    }
}

fn shaped(check: &Value) -> bool {
    let Some(fields) = check.as_object() else {
        return false;
    };
    let Some(count) = alternatives(&check["choices"]) else {
        return false;
    };
    let answer = check["answer"].as_str().unwrap_or_default();

    only(fields, &FIELDS)
        && text(&check["prompt"], 500)
        && text(&check["explanation"], 1000)
        && LETTERS[..count].contains(&answer)
}

fn alternatives(choices: &Value) -> Option<usize> {
    let items = choices
        .as_array()
        .filter(|items| (2..=LETTERS.len()).contains(&items.len()))?;

    items
        .iter()
        .zip(LETTERS)
        .all(|(choice, letter)| alternative(choice, letter))
        .then_some(items.len())
}

fn alternative(choice: &Value, letter: &str) -> bool {
    choice
        .as_object()
        .is_some_and(|fields| only(fields, &["letter", "content"]))
        && choice["letter"] == letter
        && text(&choice["content"], 200)
}

fn text(value: &Value, limit: usize) -> bool {
    value
        .as_str()
        .is_some_and(|text| !text.trim().is_empty() && text.chars().count() <= limit)
}

fn only(fields: &Map<String, Value>, allowed: &[&str]) -> bool {
    fields.keys().all(|key| allowed.contains(&key.as_str()))
}
