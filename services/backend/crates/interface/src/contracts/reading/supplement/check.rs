use serde_json::{Value, json};

use crate::openapi::Contract;
use crate::openapi::types::object;

const LETTERS: [&str; 5] = ["A", "B", "C", "D", "E"];

const DESCRIPTION: &str = "Pergunta rápida opcional da aula. O aparelho corrige a \
    resposta, que não entra na verificação.";

pub(super) fn register(doc: &mut Contract) {
    let choice = object(
        &["letter", "content"],
        json!({
            "letter": letter(),
            "content": text(200)
        }),
    );
    let mut check = object(
        &["prompt", "choices", "answer", "explanation"],
        json!({
            "prompt": text(500),
            "choices": {
                "type": "array",
                "minItems": 2,
                "maxItems": 5,
                "items": choice
            },
            "answer": letter(),
            "explanation": text(1000)
        }),
    );

    check["description"] = json!(DESCRIPTION);
    doc.schema("StudyCheck", check);
}

fn letter() -> Value {
    json!({
        "type": "string",
        "enum": LETTERS
    })
}

fn text(limit: u32) -> Value {
    json!({
        "type": "string",
        "minLength": 1,
        "maxLength": limit
    })
}
