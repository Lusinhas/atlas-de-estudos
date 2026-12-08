use serde_json::{Value, json};
use std::collections::BTreeMap;
use worker::{D1PreparedStatement, Env};

use super::{Ledger, normalize};
use crate::models::editor::archive::Table;
use crate::queries::editor::archive::{children::children, restore::upsert};
use crate::services::editor::media::stage;
use atlas_infrastructure::data::store::Db;
use atlas_interface::response::{Failure, Result};

pub struct Restoration<'a> {
    pub(super) env: &'a Env,
    pub(super) db: &'a Db,
    pub(super) now: String,
    pub(super) files: BTreeMap<String, Vec<u8>>,
    pub(super) writes: Vec<D1PreparedStatement>,
    pub(super) counts: Value,
    pub(super) ledger: Ledger,
}

impl<'a> Restoration<'a> {
    pub async fn open(
        env: &'a Env,
        db: &'a Db,
        files: BTreeMap<String, Vec<u8>>,
    ) -> Result<Self> {
        let clock = "SELECT strftime('%Y-%m-%dT%H:%M:%fZ','now') AS time";
        let now = db.one(clock, &[]).await?.unwrap()["time"]
            .as_str()
            .unwrap()
            .to_owned();

        Ok(Self {
            env,
            db,
            now,
            files,
            writes: vec![],
            counts: json!({}),
            ledger: Ledger::default(),
        })
    }

    pub async fn section(&mut self, t: Table, path: &str) -> Result<()> {
        let raw = self.take(path)?;
        let rows: Vec<Value> =
            serde_json::from_slice(&raw).map_err(|_| Failure::input())?;

        self.counts[t.section()] = json!(rows.len());

        for source in &rows {
            self.row(t, source).await?;
        }

        Ok(())
    }

    pub async fn finish(
        mut self,
        audit: D1PreparedStatement,
    ) -> Result<(Value, Vec<String>)> {
        if !self.files.is_empty() {
            return Err(Failure::input());
        }

        let created = self.settle().await?;

        self.writes.push(audit);
        self.db.commit(self.writes).await?;
        atlas_infrastructure::data::cache::changed();

        Ok((self.counts, created))
    }

    async fn row(&mut self, t: Table, source: &Value) -> Result<()> {
        let mut row = normalize(t, source, &self.now)?;

        self.adopt(t, source, &mut row).await?;
        self.ledger.observe(t, &row)?;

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

    fn take(&mut self, path: &str) -> Result<Vec<u8>> {
        self.files
            .remove(path.trim_start_matches("./"))
            .ok_or_else(Failure::input)
    }
}
