use serde_json::{Value, json};

use super::{fields, object, optional};
use crate::openapi::Contract;

const PRESETS: [&str; 26] = [
    "book",
    "clipboard",
    "notebook",
    "papers",
    "stack",
    "cap",
    "calculator",
    "pencil",
    "stopwatch",
    "target",
    "padlock",
    "magnifier",
    "gear",
    "laptop",
    "phone",
    "bubble",
    "globe",
    "flask",
    "magnet",
    "bulb",
    "plant",
    "ball",
    "palette",
    "temple",
    "scales",
    "signpost",
];

pub(super) fn register(doc: &mut Contract) {
    doc.schema(
        "Icon",
        json!({
            "description": "Ícone predefinido ou imagem enviada pela equipe.",
            "oneOf": [preset(), image()]
        }),
    );

    doc.schema(
        "Category",
        object(
            &["slug", "name", "icon"],
            json!({
                "slug": {"type": "string"},
                "name": {"type": "string"},
                "icon": optional("Icon")
            }),
        ),
    );
    let mut facet = fields(&["area", "value", "slug", "name"], &["count"], &[]);
    facet["icon"] = optional("Icon");

    doc.schema(
        "AreaFacet",
        object(&["area", "slug", "name", "icon", "count"], facet),
    );
}

fn preset() -> Value {
    object(
        &["kind", "name"],
        json!({
            "kind": {
                "type": "string",
                "enum": ["preset"]
            },
            "name": {
                "type": "string",
                "enum": PRESETS
            }
        }),
    )
}

fn image() -> Value {
    object(
        &["kind", "key", "alt"],
        json!({
            "kind": {
                "type": "string",
                "enum": ["image"]
            },
            "key": {
                "type": "string",
                "description": "Chave da mídia servida em /api/assets/{key}."
            },
            "alt": {"type": "string"}
        }),
    )
}
