use serde_json::Value;
use std::collections::HashSet;

use atlas_interface::request::field;
use atlas_interface::response::{Failure, Result};

pub(crate) fn changed<'a>(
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

#[cfg(test)]
mod tests {
    use serde_json::json;

    use super::answer;

    #[test]
    fn objective_answers_name_one_of_the_choices() {
        let choices = json!([{"letter": "A"}, {"letter": "B"}]);
        let stored = json!({"kind": "objetiva", "answer": "A", "choices": choices});
        let imported = json!({"kind": "objetiva", "answer": "E", "choices": choices});

        assert!(answer(&json!({"answer": "B"}), Some(&stored)).is_ok());
        assert!(answer(&json!({"answer": null}), Some(&stored)).is_ok());
        assert!(answer(&json!({"title": "Nova"}), Some(&imported)).is_ok());
        assert!(answer(&json!({"kind": "discursiva", "answer": "Z"}), None).is_ok());

        for change in [
            json!({"answer": "C"}),
            json!({"answer": 1}),
            json!({"choices": [{"letter": "B"}]}),
        ] {
            let refused = answer(&change, Some(&stored)).unwrap_err();

            assert_eq!((refused.0, refused.1), (400, "INVALID_INPUT"), "{change}");
        }

        assert!(answer(&json!({"answer": "A", "choices": []}), None).is_err());
    }
}
