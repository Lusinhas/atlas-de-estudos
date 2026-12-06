use serde_json::{Value, json};

pub(in crate::openapi) fn reference(name: &str) -> Value {
    json!({"$ref": format!("#/components/schemas/{name}")})
}

pub(in crate::openapi) fn array(name: &str) -> Value {
    json!({
        "type": "array",
        "items": reference(name)
    })
}

pub(in crate::openapi) fn object(required: &[&str], properties: Value) -> Value {
    json!({
        "type": "object",
        "required": required,
        "properties": properties
    })
}
