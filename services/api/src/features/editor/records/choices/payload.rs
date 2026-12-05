use serde_json::{Value, json};

use super::super::fields::document;

pub fn parse(value: Value) -> Option<Value> {
    let nodes = value.as_array()?;
    if !matches!(nodes.len(), 0 | 2..=5) {
        return None;
    }
    let mut seen = Vec::with_capacity(nodes.len());
    let mut choices = Vec::with_capacity(nodes.len());

    for node in nodes {
        let fields = node.as_object()?;
        let letter = fields.get("letter")?.as_str()?;
        if fields.len() != 2
            || !matches!(letter, "A" | "B" | "C" | "D" | "E")
            || seen.contains(&letter)
        {
            return None;
        }
        let (content, _) = document(fields.get("content")?, false)?;

        seen.push(letter);
        choices.push(json!({"letter":letter,"content":content}));
    }

    Some(Value::Array(choices))
}
