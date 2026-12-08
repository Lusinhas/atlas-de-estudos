use serde_json::Value;
use std::collections::HashSet;

use crate::transport::request::field;
use crate::transport::response::{Failure, Result};

pub(super) fn changed<'a>(
    data: &'a Value,
    previous: Option<&Value>,
) -> Result<Option<&'a [Value]>> {
    let original = previous.and_then(|item| item.get("choices"));
    let Some(choices) = data.get("choices").filter(|value| Some(*value) != original)
    else {
        return Ok(None);
    };
    let choices = choices
        .as_array()
        .filter(|items| items.len() <= 30)
        .ok_or_else(Failure::input)?;
    let mut letters = HashSet::new();

    for choice in choices {
        let letter = field(choice, "letter", 8)?;

        if !letters.insert(letter) || !choice["content"].is_array() {
            return Err(Failure::input());
        }
    }

    Ok(Some(choices))
}

pub(crate) fn answer(data: &Value, previous: Option<&Value>) -> Result<()> {
    let before = |key: &str| previous.map_or(&Value::Null, |item| &item[key]);
    let merged = |key: &str| data.get(key).unwrap_or_else(|| before(key));
    let kind = merged("kind").as_str().unwrap_or("objetiva");
    let answer = merged("answer");

    if kind != "objetiva" || answer.is_null() {
        return Ok(());
    }

    let legacy = answer == before("answer") && !listed(before("choices"), answer);

    if legacy || listed(merged("choices"), answer) {
        return Ok(());
    }

    Err(Failure::invalid(
        "O gabarito precisa ser a letra de uma das alternativas.",
    ))
}

fn listed(choices: &Value, answer: &Value) -> bool {
    choices
        .as_array()
        .is_some_and(|items| items.iter().any(|item| &item["letter"] == answer))
}
