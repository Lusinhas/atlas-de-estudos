use serde_json::{Value, json};

use super::super::check::{LETTERS, validate};
use super::{valid, with};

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
