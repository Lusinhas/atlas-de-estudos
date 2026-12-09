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

#[cfg(all(test, not(target_arch = "wasm32")))]
mod tests {
    use serde_json::{Value, json};
    use std::collections::BTreeMap;

    use crate::models::editor::records::{Change, section};

    #[test]
    fn changes_read_omitted_columns_from_the_stored_record() {
        let values = BTreeMap::from([("icon_preset".to_owned(), json!("flask"))]);
        let previous = json!({"slug": "quimica", "iconAssetId": "imagem"});
        let edit = change("courses", &values, Some(&previous));
        let draft = change("areas", &values, None);

        assert!(!edit.creating());
        assert_eq!(edit.merged("icon_preset"), "flask");
        assert_eq!(edit.merged("icon_asset_id"), "imagem");
        assert!(edit.changes("icon_preset"));
        assert!(!edit.changes("slug"));
        assert!(draft.creating());
        assert!(draft.changes("slug"));
        assert_eq!(draft.merged("icon_asset_id"), Value::Null);
    }

    fn change<'a>(
        name: &str,
        values: &'a BTreeMap<String, Value>,
        previous: Option<&'a Value>,
    ) -> Change<'a> {
        Change {
            section: section(name).unwrap(),
            id: "registro",
            values,
            previous,
        }
    }
}
