use serde_json::json;

use super::super::types::{array, fields, object, page};
use crate::openapi::Contract;

pub(super) fn register(doc: &mut Contract) {
    doc.schema(
        "Repertoire",
        object(
            &["id", "slug", "name", "idea"],
            json!({
                "id": {"type": "string"},
                "slug": {"type": "string"},
                "name": {"type": "string"},
                "title": {"type": "string"},
                "idea": {"type": "string"},
                "author": {"type": ["string", "null"]},
                "uses": {
                    "type": "array",
                    "items": {"type": "string"}
                },
                "limits": {"type": ["string", "null"]},
                "sourceUrl": {"type": ["string", "null"]}
            }),
        ),
    );

    doc.schema("RepertoirePage", page("Repertoire", json!(null)));

    doc.schema(
        "EssayLibrary",
        object(
            &["counts", "recentModels", "recentRepertoires"],
            json!({
                "counts": object(
                    &["models", "prompts", "repertoires"],
                    fields(&[], &["models", "prompts", "repertoires"], &[])
                ),
                "recentModels": array("Model"),
                "recentRepertoires": array("Repertoire")
            }),
        ),
    );
}
