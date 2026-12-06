use serde_json::{Map, Value};

pub fn camel(s: &str) -> String {
    let mut result = String::new();
    let mut upper = false;

    for c in s.chars() {
        if c == '_' {
            upper = true;
        } else if upper {
            result.extend(c.to_uppercase());
            upper = false;
        } else {
            result.push(c);
        }
    }

    result
}

pub fn decode(row: &Value) -> Value {
    let mut map = Map::new();

    if let Some(fields) = row.as_object() {
        for (k, v) in fields {
            if ["object_key", "bucket"].contains(&k.as_str()) {
                continue;
            }

            let val = match k.as_str() {
                "content" | "context" | "institution" | "statement" | "metadata"
                | "steps" | "parts" => v
                    .as_str()
                    .and_then(|s| serde_json::from_str(s).ok())
                    .unwrap_or_else(|| v.clone()),
                _ => v.clone(),
            };

            map.insert(camel(k), val);
        }
    }

    if let Some(key) = map.get("key").and_then(Value::as_str) {
        map.insert("url".into(), Value::String(format!("/api/assets/{key}")));
    }

    Value::Object(map)
}

pub fn flatten(v: &Value) -> String {
    match v {
        Value::String(s) => s.clone(),
        Value::Array(a) => a.iter().map(flatten).collect::<Vec<_>>().join(" "),
        Value::Object(o) => o
            .iter()
            .filter(|(k, _)| {
                matches!(
                    k.as_str(),
                    "text" | "content" | "items" | "blocks" | "children" | "caption"
                )
            })
            .map(|(_, v)| flatten(v))
            .collect::<Vec<_>>()
            .join(" "),
        _ => String::new(),
    }
}
