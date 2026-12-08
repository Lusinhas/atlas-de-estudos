use serde::Serialize;
use serde_json::{Value, json};
use std::collections::HashMap;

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
