use std::collections::{BTreeSet, HashMap};

use serde::Serialize;
use serde_json::{Value, json};

use atlas_infrastructure::data::store::text;
use atlas_interface::response::Failure;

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
