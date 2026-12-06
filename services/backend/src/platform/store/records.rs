use serde_json::Value;

pub fn decode(row: Value) -> Value {
    let Value::Object(map) = row else { return row };
    let mut result = serde_json::Map::new();

    for (name, value) in map {
        if let Some(key) = name.strip_prefix('@') {
            let parsed = value.as_str().and_then(|s| serde_json::from_str(s).ok());

            result.insert(key.into(), parsed.unwrap_or(Value::Null));
        } else if let Some(key) = name.strip_prefix('#') {
            result.insert(key.into(), Value::Bool(value.as_i64().unwrap_or(0) != 0));
        } else if !name.starts_with('_') {
            result.insert(name, value);
        }
    }

    Value::Object(result)
}

pub fn text<'a>(row: &'a Value, key: &str) -> &'a str {
    row[key].as_str().unwrap_or_default()
}

pub fn field(row: &mut Value, key: &str) -> Value {
    row.as_object_mut()
        .and_then(|m| m.remove(key))
        .unwrap_or(Value::Null)
}

pub fn object(row: &Value, keys: &[&str]) -> Value {
    keys.iter()
        .map(|&key| (key.to_owned(), row[key].clone()))
        .collect()
}
