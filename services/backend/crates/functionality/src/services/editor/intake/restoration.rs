use serde_json::{Value, json};
use std::collections::BTreeMap;
use worker::{D1PreparedStatement, Env};

use super::{Ledger, normalize::clock};
use crate::models::editor::archive::Table;
use crate::services::editor::integrity::Census;
use crate::services::editor::placement::Placement;
use atlas_infrastructure::queries::Db;
use atlas_infrastructure::services::cache;
use atlas_interface::models::{Failure, Result};

pub struct Restoration<'a> {
    pub(super) env: &'a Env,
    pub(super) db: &'a Db,
    pub(super) now: String,
    pub(super) files: BTreeMap<String, Vec<u8>>,
    pub(super) writes: Vec<D1PreparedStatement>,
    pub(super) counts: Value,
    pub(super) ledger: Ledger,
    pub(super) census: Census,
    pub(super) placement: Placement,
}

impl<'a> Restoration<'a> {
    pub async fn open(
        env: &'a Env,
        db: &'a Db,
        files: BTreeMap<String, Vec<u8>>,
    ) -> Result<Self> {
        let now = clock(db).await?;

        Ok(Self {
            env,
            db,
            now,
            files,
            writes: vec![],
            counts: json!({}),
            ledger: Ledger::default(),
            census: Census::default(),
            placement: Placement::default(),
        })
    }

    pub async fn section(&mut self, t: Table, path: &str) -> Result<()> {
        let raw = self.take(path)?;
        let mut rows: Vec<Value> =
            serde_json::from_slice(&raw).map_err(|_| Failure::input())?;

        self.counts[t.section()] = json!(rows.len());

        if t.name == "lessons" {
            self.place(&mut rows).await?;
        }

        for source in &rows {
            self.row(t, source).await?;
        }

        Ok(())
    }

    pub async fn gap(&self) -> Result<Option<String>> {
        self.census.gap(self.db).await
    }

    pub async fn finish(mut self, audit: D1PreparedStatement) -> Result<Value> {
        if !self.files.is_empty() {
            return Err(Failure::input());
        }

        let areas = self.settle().await?;
        let mut receipt = self.placement.receipt();

        self.writes.push(audit);
        self.db.commit(self.writes).await?;
        cache::changed();

        receipt["imported"] = self.counts;
        receipt["createdAreas"] = json!(areas);
        Ok(receipt)
    }

    async fn place(&mut self, rows: &mut [Value]) -> Result<()> {
        let records = self.placement.arrange(self.db, rows, &self.now).await?;

        for (table, source) in &records {
            self.row(*table, source).await?;
        }

        Ok(())
    }

    pub(super) fn take(&mut self, path: &str) -> Result<Vec<u8>> {
        self.files
            .remove(path.trim_start_matches("./"))
            .ok_or_else(Failure::input)
    }
}
