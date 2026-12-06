use serde_json::json;

use crate::openapi::Contract;
use crate::openapi::types::{object, reference};

pub(super) fn register(doc: &mut Contract) {
    doc.schema(
        "Asset",
        object(
            &["id", "key", "url"],
            json!({
                "id": {"type": "string"},
                "key": {"type": "string"},
                "url": {"type": "string"},
                "mime": {"type": "string"},
                "alt": {"type": "string"},
                "bytes": {"type": "integer"},
                "width": {"type": ["integer", "null"]},
                "height": {"type": ["integer", "null"]},
                "caption": {"type": ["string", "null"]},
                "credit": {"type": ["string", "null"]},
                "blurhash": {"type": ["string", "null"]}
            }),
        ),
    );

    doc.schema(
        "BlockAsset",
        object(
            &[],
            json!({
                "key": {"type": "string"},
                "assetId": {"type": ["string", "null"]},
                "url": {"type": "string"},
                "alt": {"type": "string"},
                "caption": {"type": ["string", "null"]},
                "credit": {"type": ["string", "null"]},
                "width": {"type": ["integer", "null"]},
                "height": {"type": ["integer", "null"]}
            }),
        ),
    );

    doc.schema(
        "Block",
        object(
            &["type"],
            json!({
                "type": {
                    "type": "string",
                    "description": "Variante do bloco de conteúdo."
                },
                "text": {"type": "string"},
                "level": {
                    "type": "integer",
                    "minimum": 2,
                    "maximum": 4
                },
                "role": {"type": "string"},
                "layout": {"type": "string"},
                "tex": {"type": "string"},
                "caption": {"type": "string"},
                "display": {"type": "boolean"},
                "ordered": {"type": "boolean"},
                "asset": reference("BlockAsset"),
                "items": {
                    "type": "array",
                    "items": {"anyOf": [{"type": "string"}, reference("UnknownObject")]}
                },
                "headers": {
                    "type": "array",
                    "items": {"type": "string"}
                },
                "rows": {
                    "type": "array",
                    "items": {
                        "type": "array",
                        "items": {"type": "string"}
                    }
                }
            }),
        ),
    );
}
