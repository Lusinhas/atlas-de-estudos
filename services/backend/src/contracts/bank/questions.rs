use serde_json::json;

use super::super::types::{array, fields, nullable, object, optional, reference};
use crate::openapi::Contract;

pub(super) fn register(doc: &mut Contract) {
    let mut question = fields(
        &["id", "kind", "title", "statementPreview", "createdAt"],
        &["number"],
        &["hasSolution"],
    );
    for key in ["code", "difficulty", "sourceUrl"] {
        question[key] = json!({"type": ["string", "null"]});
    }
    question["page"] = json!({"type": ["integer", "null"]});
    for key in ["subject", "topic"] {
        question[key] = optional("Subject");
    }
    question["exam"] = reference("Exam");
    question["institution"] = reference("Institution");
    let required = ["id", "number", "kind", "exam"];

    doc.schema("Question", object(&required, question.clone()));

    let metadata = object(
        &[],
        json!({
            "annulled": {"type": ["boolean", "number"]},
            "keyDisputed": {"type": ["boolean", "number"]},
            "transcription": object(
                &[],
                json!({
                    "status": {"type": "string"},
                    "officialAnswer": {"type": "string"},
                    "annulled": {"type": ["boolean", "number"]},
                    "keyDisputed": {"type": ["boolean", "number"]},
                    "correctAssertionCodes": {
                        "type": "array",
                        "items": {"type": "string"}
                    }
                })
            ),
            "solutionReading": object(&[], fields(&["url", "provider"], &["page"], &[])),
            "hints": {
                "type": "array",
                "maxItems": 2,
                "items": {"type": "string"}
            }
        }),
    );
    question.as_object_mut().unwrap().extend(
        json!({
            "statement": array("Block"),
            "context": nullable(array("Block")),
            "metadata": metadata,
            "answer": {"type": ["string", "null"]},
            "nextQuestionId": {"type": ["string", "null"]},
            "choices": array("Choice"),
            "solution": optional("Solution"),
            "assets": array("Asset"),
            "hints": {
                "type": "array",
                "maxItems": 2,
                "items": {"type": "string"}
            }
        })
        .as_object()
        .unwrap()
        .clone(),
    );

    doc.schema("QuestionDetail", object(&required, question));
    sequence(doc);
}

fn sequence(doc: &mut Contract) {
    let neighbour = json!({
        "type": ["object", "null"],
        "required": ["id", "page"],
        "properties": {
            "id": {"type": "string"},
            "page": {"type": "integer", "minimum": 1}
        }
    });
    let fields = json!({
        "position": {"type": "integer", "minimum": 1},
        "total": {"type": "integer", "minimum": 1},
        "pageSize": {"type": "integer", "minimum": 1, "maximum": 100},
        "previous": neighbour,
        "next": neighbour
    });
    let names = ["position", "total", "pageSize", "previous", "next"];

    doc.schema("QuestionSequence", object(&names, fields));
}
