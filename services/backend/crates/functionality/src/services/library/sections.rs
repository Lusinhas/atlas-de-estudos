use serde_json::{Value, json};

use crate::models::library::{Section, Visibility};
use atlas_interface::models::{Failure, Result};

const COUNTERS: [(&str, Section); 5] = [
    ("questions", Section::Questions),
    ("exams", Section::Exams),
    ("lessons", Section::Lessons),
    ("essays", Section::Writing),
    ("trainingTracks", Section::Training),
];

pub(crate) fn changes(body: &Value) -> Result<Vec<(Section, bool)>> {
    let entries = body
        .as_object()
        .filter(|fields| fields.len() == 1)
        .and_then(|fields| fields.get("sections"))
        .and_then(Value::as_object)
        .filter(|entries| !entries.is_empty())
        .ok_or_else(invalid)?;

    entries
        .iter()
        .map(|(key, value)| {
            Section::parse(key).zip(value.as_bool()).ok_or_else(invalid)
        })
        .collect()
}

pub(crate) fn redact(totals: &mut Value, view: Visibility) {
    for (key, section) in COUNTERS {
        if !view.shows(section) {
            totals[key] = json!(0);
        }
    }
}

fn invalid() -> Failure {
    Failure(
        400,
        "INVALID_INPUT",
        "Informe seções conhecidas com valores verdadeiro ou falso.",
    )
}
