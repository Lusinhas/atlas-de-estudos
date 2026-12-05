use serde_json::Value;
use worker::wasm_bindgen::JsValue;

use crate::features::editor::records::fields::Edit;

#[derive(Default)]
pub(super) struct Binding {
    pub values: Vec<JsValue>,
}

impl Binding {
    pub fn push(&mut self, value: JsValue) -> String {
        self.values.push(value);

        format!("?{}", self.values.len())
    }

    pub fn json(&mut self, value: &Value) -> String {
        let value = match value {
            Value::String(value) => value.clone().into(),
            Value::Number(value) => value.as_f64().unwrap_or_default().into(),
            _ => JsValue::NULL,
        };

        self.push(value)
    }

    pub fn fields(&mut self, edit: &Edit, now: &str) -> Vec<(&'static str, String)> {
        edit.values
            .iter()
            .map(|(column, value)| {
                let value = match value.as_bool() {
                    Some(true) if edit.revision.is_some() => {
                        format!("coalesce({column},{now})")
                    }
                    Some(true) => now.to_owned(),
                    Some(false) => "NULL".into(),
                    None => self.json(value),
                };

                (*column, value)
            })
            .collect()
    }
}
