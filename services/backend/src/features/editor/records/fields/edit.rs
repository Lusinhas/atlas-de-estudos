use serde_json::{Map, Value};

use super::super::{choices, document, solutions};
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
    pub solution: Option<Value>,
    pub media: Vec<Value>,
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

        let (choices, media) = match body.remove("choices") {
            None => (None, Vec::new()),
            Some(value) if self.name == "questions" => {
                let (choices, media) = choices::parse(value)?;
                (Some(choices), media)
            }
            _ => return None,
        };
        let mut edit = Edit {
            choices,
            solution: None,
            media,
            values: Vec::new(),
            references: Vec::new(),
            revision,
            status,
        };
        if let Some(value) = body.remove("solution") {
            if self.name != "questions" {
                return None;
            }
            let (solution, media) = solutions::parse(value)?;
            edit.values
                .push(("has_solution", Value::from(i64::from(!solution.is_null()))));
            edit.media.extend(media);
            edit.solution = Some(solution);
        }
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
                let document = document::parse(value, optional)?;
                self.media.extend(document.media);
                if let Some(search) = search {
                    self.values.push((search, Value::from(document.plain)));
                }

                document.value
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
