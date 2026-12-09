use serde_json::json;

use super::super::types::{array, fields, nullable, object, reference};
use crate::openapi::Contract;

pub(super) fn register(doc: &mut Contract) {
    doc.schema(
        "Assessment",
        object(
            &["lessonId", "version", "items"],
            json!({
                "lessonId": {"type": "string"},
                "version": {"type": "string"},
                "items": {
                    "type": "array",
                    "minItems": 3,
                    "maxItems": 3,
                    "items": object(
                        &["id", "choices"],
                        json!({
                            "id": {"type": "string"},
                            "prompt": {"type": "string"},
                            "questionId": {"type": "string"},
                            "statement": array("Block"),
                            "context": nullable(array("Block")),
                            "assets": array("Asset"),
                            "choices": {
                                "type": "array",
                                "items": {"anyOf": [{"type": "string"}, reference("Choice")]}
                            }
                        })
                    )
                }
            }),
        ),
    );

    doc.schema(
        "AssessmentSubmission",
        object(
            &["version", "answers"],
            json!({
                "version": {"type": "string"},
                "answers": {
                    "type": "array",
                    "minItems": 3,
                    "maxItems": 3,
                    "items": object(&["id", "choice"], fields(&["id", "choice"], &[], &[]))
                }
            }),
        ),
    );

    doc.schema(
        "AssessmentResult",
        object(
            &["lessonId", "version", "items", "correct", "total", "passed"],
            json!({
                "lessonId": {"type": "string"},
                "version": {"type": "string"},
                "correct": {"type": "integer"},
                "total": {"type": "integer"},
                "passed": {"type": "boolean"},
                "items": {
                    "type": "array",
                    "items": object(
                        &["id", "correct"],
                        json!({
                            "id": {"type": "string"},
                            "correct": {"type": "boolean"},
                            "answer": {"type": "string"},
                            "explanation": {"type": "string"}
                        })
                    )
                }
            }),
        ),
    );
}
