use super::{array, object, reference};
use serde_json::{Map, Value, json};

pub(in crate::openapi) fn fields(
    strings: &[&str],
    integers: &[&str],
    booleans: &[&str],
) -> Value {
    let mut map = Map::new();
    for (keys, kind) in [
        (strings, "string"),
        (integers, "integer"),
        (booleans, "boolean"),
    ] {
        for key in keys {
            map.insert((*key).into(), json!({"type": kind}));
        }
    }
    Value::Object(map)
}

pub(in crate::openapi) fn items(name: &str) -> Value {
    object(&["items"], json!({"items": array(name)}))
}

pub(in crate::openapi) fn page(name: &str, extra: Value) -> Value {
    let mut properties = fields(&[], &["page", "pageSize", "total"], &[]);
    properties["items"] = array(name);
    if let Some(fields) = extra.as_object() {
        properties.as_object_mut().unwrap().extend(fields.clone());
    }

    object(&["items", "page", "pageSize", "total"], properties)
}

pub(in crate::openapi) fn nullable(schema: Value) -> Value {
    json!({"anyOf": [schema, {"type": "null"}]})
}

pub(in crate::openapi) fn optional(name: &str) -> Value {
    nullable(reference(name))
}
