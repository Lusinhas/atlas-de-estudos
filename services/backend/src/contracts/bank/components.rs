use serde_json::json;

use super::super::types::{array, object, optional, page};
use crate::openapi::Contract;

pub(super) fn register(doc: &mut Contract) {
    let facets = json!({
        "type": "array",
        "items": {
            "type": "object",
            "properties": {
                "value": {"type": "string"},
                "slug": {"type": "string"},
                "count": {"type": "integer"},
                "name": {"type": "string"},
                "shortName": {"type": "string"},
                "year": {"type": "integer"},
                "questionCount": {"type": "integer"},
                "area": {"type": "string"},
                "icon": optional("Icon"),
                "category": optional("Category")
            }
        }
    });

    doc.schema(
        "QuestionPage",
        page(
            "Question",
            json!({
                "facets": object(
                    &[],
                    json!({
                        "areas": facets,
                        "difficulties": facets,
                        "institutions": facets,
                        "kinds": facets,
                        "phases": facets,
                        "subjects": facets,
                        "years": facets
                    })
                )
            }),
        ),
    );

    doc.schema(
        "Choice",
        object(
            &["id", "letter", "content"],
            json!({
                "id": {"type": "string"},
                "letter": {"type": "string"},
                "content": array("Block"),
                "assetId": {"type": ["string", "null"]},
                "asset": optional("Asset"),
                "position": {"type": "integer"}
            }),
        ),
    );

    doc.schema(
        "Solution",
        object(
            &["id", "steps", "parts"],
            json!({
                "id": {"type": "string"},
                "title": {"type": ["string", "null"]},
                "steps": array("Block"),
                "parts": {
                    "type": "array",
                    "items": object(
                        &[],
                        json!({
                            "label": {"type": "string"},
                            "title": {"type": ["string", "null"]},
                            "blocks": array("Block")
                        })
                    )
                },
                "why": {"type": ["string", "null"]},
                "sourceUrl": {"type": ["string", "null"]},
                "sourceProvider": {"type": ["string", "null"]},
                "sourcePage": {"type": ["integer", "null"]},
                "author": {"type": ["string", "null"]},
                "kind": {"type": "string"}
            }),
        ),
    );
}
