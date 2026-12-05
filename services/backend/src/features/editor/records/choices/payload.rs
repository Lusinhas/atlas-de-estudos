use serde_json::{Value, json};

use super::super::document;

pub fn parse(value: Value) -> Option<(Value, Vec<Value>)> {
    let nodes = value.as_array()?;
    if !matches!(nodes.len(), 0 | 2..=5) {
        return None;
    }
    let mut media = Vec::new();
    let mut seen = Vec::with_capacity(nodes.len());
    let mut choices = Vec::with_capacity(nodes.len());

    for node in nodes {
        let fields = node.as_object()?;
        let letter = fields.get("letter")?.as_str()?;
        if !fields
            .keys()
            .all(|key| matches!(key.as_str(), "id" | "letter" | "content"))
            || fields.get("id").is_some_and(|id| !id.is_string())
            || !matches!(letter, "A" | "B" | "C" | "D" | "E")
            || seen.contains(&letter)
        {
            return None;
        }
        let content = document::parse(fields.get("content")?, false)?;
        media.extend(content.media);

        seen.push(letter);
        choices.push(json!({"letter":letter,"content":content.value}));
    }

    Some((Value::Array(choices), media))
}
