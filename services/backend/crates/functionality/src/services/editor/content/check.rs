use serde_json::{Map, Value};

use atlas_interface::response::{Failure, Result};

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

#[cfg(all(test, not(target_arch = "wasm32")))]
pub(crate) mod tests {
    use serde_json::{Value, json};

    use super::{LETTERS, validate};

    const PROMPT: &str = "Numa planta na escala 1:500, uma parede mede 3 cm. \
        Qual é o comprimento real da parede?";

    pub(crate) fn valid() -> Value {
        json!({
            "prompt": PROMPT,
            "choices": [
                {
                    "letter": "A",
                    "content": "15 m"
                },
                {
                    "letter": "B",
                    "content": "150 m"
                }
            ],
            "answer": "A",
            "explanation": "Em 1:500, 3 cm representam 1.500 cm, ou seja, 15 m."
        })
    }

    pub(crate) fn with(key: &str, value: Value) -> Value {
        let mut check = valid();

        check[key] = value;
        check
    }

    fn refused(check: &Value) -> bool {
        validate(check)
            .is_err_and(|failure| (failure.0, failure.1) == (400, "INVALID_INPUT"))
    }

    fn choice(letter: &str, content: &str) -> Value {
        json!({
            "letter": letter,
            "content": content
        })
    }

    #[test]
    fn a_complete_check_or_no_check_is_accepted() {
        let five: Vec<_> = LETTERS
            .iter()
            .map(|letter| choice(letter, letter))
            .collect();

        assert!(validate(&Value::Null).is_ok());
        assert!(validate(&valid()).is_ok());
        assert!(validate(&with("answer", json!("B"))).is_ok());
        assert!(validate(&with("choices", json!(five))).is_ok());
    }

    #[test]
    fn texts_outside_the_limits_are_refused() {
        for (key, limit) in [("prompt", 500), ("explanation", 1000)] {
            assert!(validate(&with(key, json!("é".repeat(limit)))).is_ok());
            assert!(refused(&with(key, json!("é".repeat(limit + 1)))));
            assert!(refused(&with(key, json!("   "))));
            assert!(refused(&with(key, json!(3))));
        }

        let mut missing = valid();

        missing.as_object_mut().unwrap().remove("explanation");
        assert!(refused(&missing));
    }

    #[test]
    fn alternatives_follow_the_letters_of_the_bank() {
        let long = "x".repeat(201);
        let six: Vec<_> = ["A", "B", "C", "D", "E", "F"]
            .iter()
            .map(|letter| choice(letter, "x"))
            .collect();
        let extra = json!({"letter": "A", "content": "15 m", "note": "x"});

        for choices in [
            json!([choice("A", "15 m")]),
            json!(six),
            json!([choice("B", "15 m"), choice("A", "150 m")]),
            json!([choice("a", "15 m"), choice("b", "150 m")]),
            json!([choice("A", "15 m"), choice("B", " ")]),
            json!([choice("A", &long), choice("B", "150 m")]),
            json!(["15 m", "150 m"]),
            json!([extra, choice("B", "150 m")]),
        ] {
            assert!(refused(&with("choices", choices.clone())), "{choices}");
        }

        let widest = json!([choice("A", &"x".repeat(200)), choice("B", "y")]);

        assert!(validate(&with("choices", widest)).is_ok());
    }

    #[test]
    fn the_answer_must_name_one_of_the_alternatives() {
        for answer in [json!("C"), json!("a"), json!(""), json!("AB"), json!(0)] {
            assert!(refused(&with("answer", answer.clone())), "{answer}");
        }

        assert!(refused(&with("answer", Value::Null)));
        assert!(refused(&with("hint", json!("Use a escala."))));
        assert!(refused(&json!("15 m")));
    }
}
