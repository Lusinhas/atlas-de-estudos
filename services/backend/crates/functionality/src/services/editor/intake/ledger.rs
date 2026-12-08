use serde_json::{Value, json};
use std::collections::{BTreeMap, BTreeSet};

use crate::models::editor::archive::Table;
use crate::services::editor::content::{check, icon};
use atlas_interface::response::Result;

#[derive(Default)]
pub struct Ledger {
    images: BTreeMap<String, Value>,
    declared: BTreeSet<String>,
    referenced: BTreeSet<String>,
    pending: BTreeSet<String>,
}

impl Ledger {
    pub fn observe(&mut self, table: Table, row: &Value) -> Result<()> {
        match table.name {
            "assets" => self.image(row),
            "areas" => self.declared.extend(text(row, "slug")),
            "courses" | "subjects" => self.referenced.extend(text(row, "area")),
            "lesson_studies" => check::document(&row["document"])?,
            _ => {}
        }

        if matches!(table.name, "areas" | "courses") {
            return self.icon(row);
        }

        Ok(())
    }

    pub fn pending(&self) -> Value {
        json!(self.pending)
    }

    pub fn candidates(&self) -> Value {
        json!(self.missing().collect::<Vec<_>>())
    }

    pub fn verify(&self, found: &BTreeMap<String, Value>) -> Result<()> {
        for id in &self.pending {
            icon::accepts(found.get(id).and_then(Value::as_str))?;
        }

        Ok(())
    }

    pub fn provisional(&self, existing: &BTreeSet<String>) -> Vec<String> {
        self.missing()
            .filter(|slug| !existing.contains(*slug))
            .cloned()
            .collect()
    }

    fn missing(&self) -> impl Iterator<Item = &String> {
        self.referenced.difference(&self.declared)
    }

    fn image(&mut self, row: &Value) {
        if let Some(id) = row["id"].as_str() {
            self.images.insert(id.to_owned(), row["mime"].clone());
        }
    }

    fn icon(&mut self, row: &Value) -> Result<()> {
        icon::preset(&row["icon_preset"])?;
        icon::exclusive(&row["icon_preset"], &row["icon_asset_id"])?;

        let Some(id) = row["icon_asset_id"].as_str() else {
            return Ok(());
        };

        match self.images.get(id) {
            Some(mime) => icon::accepts(mime.as_str()),
            None => {
                self.pending.insert(id.to_owned());
                Ok(())
            }
        }
    }
}

fn text(row: &Value, key: &str) -> Option<String> {
    row[key]
        .as_str()
        .filter(|value| !value.is_empty())
        .map(str::to_owned)
}
