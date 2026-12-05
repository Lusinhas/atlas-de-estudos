use serde_json::json;

use crate::openapi::Contract;
use crate::openapi::types::{fields, object, reference};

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

    doc.schema(
        "StudyGuide",
        object(
            &[],
            json!({
                "title": {"type": "string"},
                "invite": {"type": "string"},
                "definition": {"type": "string"},
                "refs": {
                    "type": "array",
                    "items": object(&[], fields(&["label", "url"], &[], &[]))
                },
                "steps": {
                    "type": "array",
                    "items": object(
                        &[],
                        json!({
                            "label": {"type": "string"},
                            "rows": pairs,
                            "explanation": {"type": "string"}
                        })
                    )
                }
            }),
        ),
    );

    doc.schema(
        "StudyFormula",
        object(
            &[],
            json!({
                "idea": {"type": "string"},
                "equations": texts,
                "symbols": pairs,
                "notes": texts,
                "example": reference("StudyExample")
            }),
        ),
    );

    doc.schema(
        "StudyRelation",
        object(
            &[],
            json!({
                "tex": {"type": "string"},
                "spoken": {"type": "string"},
                "terms": pairs,
                "interpretation": {"type": "string"}
            }),
        ),
    );

    doc.schema(
        "StudyConcept",
        object(
            &[],
            json!({
                "title": {"type": "string"},
                "definition": {"type": "string"},
                "sections": {
                    "type": "array",
                    "items": object(&[], fields(&["title", "text"], &[], &[]))
                }
            }),
        ),
    );
}
