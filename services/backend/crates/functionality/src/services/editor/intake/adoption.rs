use serde_json::{Value, json};
use std::collections::{BTreeMap, BTreeSet};

use super::Restoration;
use crate::models::editor::archive::Table;
use crate::queries::editor::archive::restore::{AREAS, IMAGES, provision};
use atlas_interface::response::Result;

impl Restoration<'_> {
    pub(super) async fn adopt(
        &self,
        t: Table,
        source: &Value,
        row: &mut Value,
    ) -> Result<()> {
        let applies = match t.name {
            "institutions" => source["id"].is_null(),
            "areas" => true,
            _ => false,
        };

        if !applies {
            return Ok(());
        }

        let sql = format!("SELECT id,created_at FROM {} WHERE slug=?", t.name);

        if let Some(previous) = self.db.one(&sql, &[row["slug"].clone()]).await? {
            row["id"] = previous["id"].clone();

            if source["createdAt"].is_null() {
                row["created_at"] = previous["created_at"].clone();
            }
        }

        Ok(())
    }

    pub(super) async fn settle(&mut self) -> Result<Vec<String>> {
        let images = self.lookup(IMAGES, self.ledger.pending()).await?;

        self.ledger.verify(&images)?;

        let existing = self.lookup(AREAS, self.ledger.candidates()).await?;
        let known = existing.into_keys().collect::<BTreeSet<_>>();
        let created = self.ledger.provisional(&known);

        for slug in &created {
            let (sql, args) = provision(slug, &self.now);
            self.writes.push(self.db.sql(&sql, &args)?);
        }

        Ok(created)
    }

    async fn lookup(&self, sql: &str, list: Value) -> Result<BTreeMap<String, Value>> {
        if list.as_array().is_none_or(Vec::is_empty) {
            return Ok(BTreeMap::new());
        }

        let rows = self.db.rows(sql, &[json!(list.to_string())]).await?;

        Ok(rows
            .into_iter()
            .filter_map(|row| {
                Some((row["key"].as_str()?.to_owned(), row["value"].clone()))
            })
            .collect())
    }
}
