use serde_json::{Map, Value};

use super::{blocks, metadata};

type Object = Map<String, Value>;

#[derive(Default)]
pub(crate) struct Document {
    pub value: Value,
    pub plain: String,
    pub media: Vec<Value>,
    blocks: usize,
}

impl Document {
    pub(super) fn visit(&mut self, nodes: &[Value], depth: usize) -> Option<()> {
        if nodes.is_empty() || depth > 8 || self.blocks + nodes.len() > 500 {
            return None;
        }
        self.blocks += nodes.len();

        for node in nodes {
            let object = node.as_object()?;
            let kind = object.get("type")?.as_str()?;
            let allowed = blocks::fields(kind)?;
            if !object.keys().all(|key| {
                matches!(key.as_str(), "type" | "activity")
                    || allowed.contains(&key.as_str())
            }) || !optional(object, "activity", metadata::activity)
            {
                return None;
            }

            blocks::validate(self, kind, object, depth)?;
        }

        Some(())
    }

    pub(super) fn append(&mut self, value: &Value) -> Option<()> {
        let plain = value.as_str().filter(|_| text(value, 120_000))?;
        self.plain.push_str(plain);
        self.plain.push('\n');

        Some(())
    }
}

pub(super) fn optional(
    object: &Object,
    name: &str,
    test: impl FnOnce(&Value) -> bool,
) -> bool {
    object.get(name).is_none_or(test)
}

pub(super) fn text(value: &Value, max: usize) -> bool {
    value.as_str().is_some_and(|text| {
        text.chars().count() <= max
            && !text
                .chars()
                .any(|ch| ch.is_control() && !matches!(ch, '\t' | '\n' | '\r'))
    })
}

pub(super) fn choice(value: &Value, allowed: &[&str]) -> bool {
    value.as_str().is_some_and(|value| allowed.contains(&value))
}

pub(super) fn positive(value: &Value) -> bool {
    value.as_u64().is_some_and(|number| number > 0)
}

pub(super) fn url(value: &Value) -> bool {
    let Some(text) = value.as_str().filter(|text| text.len() <= 2000) else {
        return false;
    };

    worker::Url::parse(text).is_ok_and(|url| {
        matches!(url.scheme(), "http" | "https") && url.host().is_some()
    })
}
