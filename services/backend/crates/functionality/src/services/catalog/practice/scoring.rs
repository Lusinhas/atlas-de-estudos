use std::collections::{BTreeSet, HashMap};

use serde::Serialize;
use serde_json::{Value, json};

use atlas_infrastructure::queries::text;
use atlas_interface::models::Failure;

#[derive(Default, Serialize)]
struct Report {
    correct: usize,
    incorrect: usize,
    omitted: usize,
    changed: usize,
    items: Vec<Value>,
}

pub fn score(answers: &[Value], source: &[Value]) -> Value {
    let mut keys = HashMap::with_capacity(source.len());
    for record in source {
        let item = (&record["id"], &record["revision"]);
        keys.entry(item).or_insert(&record["answer"]);
    }

    let mut report = Report::default();
    for answer in answers {
        let item = (&answer["id"], &answer["revision"]);
        report.record(answer, keys.get(&item).copied());
    }

    json!(report)
}

impl Report {
    fn record(&mut self, answer: &Value, expected: Option<&Value>) {
        let choice = &answer["choice"];
        let (status, count) = match expected {
            None => ("changed", &mut self.changed),
            Some(_) if choice.is_null() => ("omitted", &mut self.omitted),
            Some(key) if key == choice => ("correct", &mut self.correct),
            Some(_) => ("incorrect", &mut self.incorrect),
        };

        *count += 1;
        self.items.push(json!({
            "id": answer["id"],
            "choice": choice,
            "answer": expected,
            "status": status
        }));
    }
}

pub(crate) fn validate(answers: &[Value]) -> Result<(), Failure> {
    let mut ids = BTreeSet::new();

    if !(1..=60).contains(&answers.len()) {
        return Err(invalid());
    }

    for answer in answers {
        let id = text(answer, "id");
        let revision = text(answer, "revision");
        let choice = answer.get("choice").ok_or_else(invalid)?;

        if id.is_empty()
            || id.len() > 160
            || revision.is_empty()
            || revision.len() > 160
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

pub(crate) fn invalid() -> Failure {
    Failure(
        400,
        "INVALID_ATTEMPT",
        "Verifique as respostas do simulado.",
    )
}

#[cfg(all(test, not(target_arch = "wasm32")))]
mod tests {
    use serde_json::{Value, json};

    use super::validate;

    fn answers(count: usize) -> Vec<Value> {
        (0..count)
            .map(|n| {
                json!({
                    "id": format!("q{n}"),
                    "revision": "r1",
                    "choice": "A"
                })
            })
            .collect()
    }

    fn refused(answers: &[Value]) -> bool {
        validate(answers).is_err_and(|error| error.1 == "INVALID_ATTEMPT")
    }

    #[test]
    fn attempts_carry_between_one_and_sixty_answers() {
        assert!(validate(&answers(1)).is_ok());
        assert!(validate(&answers(60)).is_ok());
        assert!(refused(&answers(0)));
        assert!(refused(&answers(61)));
    }

    #[test]
    fn each_answer_needs_a_bounded_unique_id_revision_and_choice() {
        let mut omitted = answers(1);
        omitted[0]["choice"] = Value::Null;

        assert!(validate(&omitted).is_ok());

        let long = "x".repeat(161);
        let mut repeated = answers(2);
        repeated[1]["id"] = json!("q0");

        assert!(refused(&repeated));

        for (field, value) in [
            ("id", json!("")),
            ("id", json!(long)),
            ("revision", json!("")),
            ("revision", json!(long)),
            ("choice", json!("a")),
            ("choice", json!("AB")),
            ("choice", json!(1)),
        ] {
            let mut attempt = answers(1);
            attempt[0][field] = value;

            assert!(refused(&attempt), "{field}");
        }

        let mut missing = answers(1);
        missing[0].as_object_mut().unwrap().remove("choice");

        assert!(refused(&missing));
    }
}
