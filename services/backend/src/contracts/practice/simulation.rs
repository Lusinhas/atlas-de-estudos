use serde_json::json;

use super::super::types::{array, fields, items, nullable, object};
use crate::openapi::Contract;

pub(super) fn register(doc: &mut Contract) {
    let labels = ["id", "revision", "board"];
    let mut card = fields(&labels, &["number", "year"], &[]);
    for key in ["subject", "subjectSlug"] {
        card[key] = json!({"type": ["string", "null"]});
    }

    doc.schema(
        "SimulationCard",
        object(&["id", "revision", "number", "year", "board"], card),
    );

    doc.schema("SimulationDraw", items("SimulationCard"));

    doc.schema(
        "SimulationItem",
        object(
            &["id", "revision", "statement", "choices", "assets"],
            json!({
                "id": {"type": "string"},
                "revision": {"type": "string"},
                "statement": array("Block"),
                "context": nullable(array("Block")),
                "assets": array("Asset"),
                "choices": {
                    "type": "array",
                    "items": object(
                        &["letter", "content"],
                        json!({
                            "letter": {"type": "string"},
                            "content": array("Block"),
                            "assetId": {"type": ["string", "null"]}
                        })
                    )
                }
            }),
        ),
    );

    doc.schema(
        "SimulationSubmission",
        object(
            &["answers"],
            json!({
                "answers": {
                    "type": "array",
                    "minItems": 1,
                    "maxItems": 60,
                    "items": object(
                        &["id", "revision", "choice"],
                        json!({
                            "id": {"type": "string"},
                            "revision": {"type": "string"},
                            "choice": {
                                "type": ["string", "null"],
                                "pattern": "^[A-Z]$"
                            }
                        })
                    )
                }
            }),
        ),
    );

    doc.schema(
        "SimulationResult",
        object(
            &["correct", "incorrect", "omitted", "changed", "items"],
            json!({
                "correct": {"type": "integer"},
                "incorrect": {"type": "integer"},
                "omitted": {"type": "integer"},
                "changed": {"type": "integer"},
                "items": {
                    "type": "array",
                    "items": object(
                        &["id", "choice", "answer", "status"],
                        json!({
                            "id": {"type": "string"},
                            "choice": {"type": ["string", "null"]},
                            "answer": {"type": ["string", "null"]},
                            "status": {
                                "type": "string",
                                "enum": ["correct", "incorrect", "omitted", "changed"]
                            }
                        })
                    )
                }
            }),
        ),
    );
}
