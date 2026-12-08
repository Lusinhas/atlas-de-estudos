use crate::features::editor::fields::{decode, section, values};
use crate::features::editor::question::answer;
use serde_json::json;

#[test]
fn persisted_documents_are_editable_without_losing_their_structure() {
    let source = json!({
        "statement": "[{\"type\":\"paragraph\",\"text\":\"Leia.\"}]",
        "source_key": "question-key",
        "object_key": "private/location"
    });
    let decoded = decode(&source);

    assert_eq!(decoded["statement"][0]["text"], "Leia.");
    assert_eq!(decoded["sourceKey"], "question-key");
    assert!(decoded.get("objectKey").is_none());
    let set = values(
        section("questions").unwrap(),
        &json!({ "statement": decoded["statement"] }),
        Some(&decoded),
    )
    .unwrap();

    assert_eq!(set["statement_text"], "Leia.");
}

#[test]
fn record_boundaries_require_parent_and_validate_types() {
    let exams = section("exams").unwrap();

    assert!(values(exams, &json!({"year":2026, "title":"Questões"}), None).is_err());
    assert!(values(exams, &json!({"year":"texto"}), Some(&json!({}))).is_err());
    assert!(section("admin_sessions").is_err());
}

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
