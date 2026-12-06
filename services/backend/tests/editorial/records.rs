use crate::features::editor::fields::{decode, section, values};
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
