use serde_json::Value;
use std::collections::BTreeSet;

use super::{Restoration, normalize};
use crate::models::editor::archive::Table;
use crate::queries::editor::archive::children::children;
use crate::queries::editor::archive::restore::{AREAS, IMAGES, provision, upsert};
use crate::queries::editor::lookup::pairs;
use crate::services::editor::media::stage;
use atlas_interface::models::{Failure, Result};

impl Restoration<'_> {
    pub(super) async fn row(&mut self, t: Table, source: &Value) -> Result<()> {
        let mut row = normalize(t, source, &self.now)?;

        self.adopt(t, source, &mut row).await?;
        self.ledger.observe(t, &row)?;
        self.census.observe(t, &row);
        self.placement.observe(t, &row);

        if t.name == "assets" {
            let bytes =
                self.take(source["path"].as_str().ok_or_else(Failure::input)?)?;
            let staged = stage(self.env, self.db, t, &row, bytes).await?;

            self.writes.extend(staged);
        } else {
            self.writes.extend(upsert(self.db, t, &row, None)?);
        }

        if t.name == "questions" {
            let children = children(self.db, &row, source, &self.now)?;
            self.writes.extend(children);
        }

        Ok(())
    }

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
        let images = pairs(self.db, IMAGES, self.ledger.pending()).await?;

        self.ledger.verify(&images)?;

        let existing = pairs(self.db, AREAS, self.ledger.candidates()).await?;
        let known = existing.into_keys().collect::<BTreeSet<_>>();
        let created = self.ledger.provisional(&known);

        for slug in &created {
            let (sql, args) = provision(slug, &self.now);
            self.writes.push(self.db.sql(&sql, &args)?);
        }

        Ok(created)
    }
}
