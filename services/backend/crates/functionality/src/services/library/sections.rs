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

#[cfg(all(test, not(target_arch = "wasm32")))]
mod tests {
    use serde_json::{Value, json};

    use super::changes;
    use crate::models::library::Section::{self, Questions, Writing};

    #[test]
    fn partial_changes_name_known_sections_with_booleans() {
        let body = json!({
            "sections": {
                "questions": false,
                "writing": true
            }
        });

        assert_eq!(
            changes(&body).unwrap(),
            [(Questions, false), (Writing, true)]
        );
    }

    #[test]
    fn every_stable_key_is_accepted() {
        for section in Section::ALL {
            let body = json!({ "sections": { (section.key()): false } });

            assert_eq!(changes(&body).unwrap(), [(section, false)]);
        }
    }

    #[test]
    fn unknown_keys_and_malformed_bodies_are_refused() {
        for body in [
            json!({ "sections": { "questions": false, "home": false } }),
            json!({ "sections": { "questions": "false" } }),
            json!({ "sections": { "questions": null } }),
            json!({ "sections": { "Questions": false } }),
            json!({ "sections": {} }),
            json!({ "sections": ["questions"] }),
            json!({ "sections": { "questions": false }, "extra": true }),
            json!({ "questions": false }),
            json!([]),
            Value::Null,
        ] {
            let failure = changes(&body).unwrap_err();

            assert_eq!((failure.0, failure.1), (400, "INVALID_INPUT"), "{body}");
        }
    }
}
