use serde_json::json;

use crate::openapi::Contract;
use crate::openapi::types::{fields, object};

pub(super) fn register(doc: &mut Contract) {
    let texts = json!({
        "type": "array",
        "items": {"type": "string"}
    });
    let pairs = json!({
        "type": "array",
        "items": {
            "type": "array",
            "minItems": 2,
            "maxItems": 2,
            "items": {"type": "string"}
        }
    });
    let mut example = fields(
        &[
            "title",
            "board",
            "prompt",
            "method",
            "answer",
            "sourceUrl",
            "support",
            "situation",
        ],
        &["year", "number"],
        &[],
    );
    example["questionId"] = json!({"type": ["string", "null"]});
    example["steps"] = texts.clone();

    doc.schema("StudyExample", object(&[], example));

    doc.schema(
        "StudyUnit",
        object(
            &[],
            json!({
                "title": {"type": "string"},
                "opening": texts,
                "terms": pairs,
                "lessons": {
                    "type": "array",
                    "items": object(&[], fields(&["title", "slug"], &[], &[]))
                }
            }),
        ),
    );

    doc.schema(
        "StudyFraction",
        object(
            &[],
            json!({
                "selected": {"type": "integer"},
                "total": {"type": "integer"},
                "caption": {"type": "string"},
                "equivalent": object(&[], fields(&["caption"], &["selected", "total"], &[]))
            }),
        ),
    );
}
