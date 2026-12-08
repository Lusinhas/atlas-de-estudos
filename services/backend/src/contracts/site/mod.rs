use serde_json::{Value, json};

use super::Contract;

mod icon;
mod identity;

const TAG: &str = "Identidade do site";

const KEY: &str = "^[0-9a-f]{64}\\.(png|jpg|webp)$";

pub(super) fn register(doc: &mut Contract) {
    identity::register(doc);
    icon::register(doc);
}

fn revalidation() -> Value {
    json!({
        "name": "If-None-Match",
        "in": "header",
        "required": false,
        "schema": {"type": "string"}
    })
}

fn caching() -> Value {
    json!({
        "ETag": {"schema": {"type": "string"}},
        "Cache-Control": {"schema": {"type": "string"}}
    })
}
