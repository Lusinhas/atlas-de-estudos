use serde_json::{Map, Value};

use super::document::document;
use super::model::Resource;
use super::value::{
    Rule::{self, *},
    revision,
};

pub(crate) struct Edit {
    pub values: Vec<(&'static str, Value)>,
    pub references: Vec<(&'static str, Value)>,
    pub revision: Option<String>,
    pub choices: Option<Value>,
    pub status: Option<String>,
}

impl Resource {
    pub fn edit(&self, mut body: Map<String, Value>, creating: bool) -> Option<Edit> {
        let revision = match (creating, body.remove("revision")) {
            (true, None) => None,
            (false, Some(Value::String(value))) => Some(revision(value)?),
            _ => return None,
        };
        let status = match body.remove("transcriptionStatus") {
            None => None,
            Some(Value::String(value))
                if self.transcribed()
                    && !creating
                    && matches!(value.as_str(), "pending" | "verified") =>
            {
                Some(value)
            }
            _ => return None,
        };

        let choices = match body.remove("choices") {
            None => None,
            Some(value) if self.name == "questions" => {
                Some(super::super::choices::parse(value)?)
            }
            _ => return None,
        };
        let mut edit = Edit {
            choices,
            values: Vec::new(),
            references: Vec::new(),
            revision,
            status,
        };
        for &(name, column, rule, required) in self.fields {
            match body.remove(name) {
                Some(value) => edit.add(column, rule, &value, !required)?,
                None if creating && required => return None,
                None => {}
            }
        }

        (body.is_empty()
            && (!edit.values.is_empty()
                || edit.status.is_some()
                || edit.choices.is_some()))
        .then_some(edit)
    }
}

impl Edit {
    fn add(
        &mut self,
        column: &'static str,
        rule: Rule,
        value: &Value,
        optional: bool,
    ) -> Option<()> {
        let normalized = match rule {
            Document(search) => {
                let (document, plain) = document(value, optional)?;
                if let Some(search) = search {
                    self.values.push((search, Value::from(plain)));
                }

                document
            }
            _ => rule.field(column, value, optional)?,
        };

        if let Link(table) = rule
            && !normalized.is_null()
        {
            self.references.push((table, normalized.clone()));
        }

        self.values.push((column, normalized));

        Some(())
    }
}
