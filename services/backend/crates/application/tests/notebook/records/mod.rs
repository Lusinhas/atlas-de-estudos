mod exchange;
mod limits;

use serde_json::{Value, json};

pub(super) use exchange::exchange;
pub(super) use limits::limits;

fn note(id: &str, base: Value, text: &str) -> Value {
    json!({
        "id": id,
        "collection": "note",
        "payload": {"text": text},
        "baseVersion": base
    })
}
