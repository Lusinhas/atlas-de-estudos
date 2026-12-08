use serde_json::Value;
use std::collections::BTreeMap;

use super::Section;
use crate::services::editor::fields::camel;

pub struct Change<'a> {
    pub section: Section,
    pub id: &'a str,
    pub values: &'a BTreeMap<String, Value>,
    pub previous: Option<&'a Value>,
}

impl Change<'_> {
    pub fn creating(&self) -> bool {
        self.previous.is_none()
    }

    pub fn merged(&self, column: &str) -> Value {
        self.values
            .get(column)
            .cloned()
            .or_else(|| self.previous.map(|record| record[camel(column)].clone()))
            .unwrap_or(Value::Null)
    }

    pub fn changes(&self, column: &str) -> bool {
        match (self.values.get(column), self.previous) {
            (Some(value), Some(record)) => value != &record[camel(column)],
            (_, None) => true,
            (None, Some(_)) => false,
        }
    }
}
