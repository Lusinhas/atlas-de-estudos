use serde_json::{Value, json};
use std::collections::{BTreeMap, BTreeSet};

use super::probe::{Kind, Probe, lookup};
use crate::models::editor::archive::{TABLES, Table, table};
use crate::models::editor::integrity::{links, required, unique};
use atlas_infrastructure::queries::Db;
use atlas_interface::models::Result;

const NAMES: [&str; 3] = ["slug", "source_key", "key"];

#[derive(Default)]
pub struct Census {
    rows: BTreeMap<&'static str, Vec<Entry>>,
}

pub(super) struct Entry {
    pub(super) key: String,
    pub(super) fields: Value,
    complete: bool,
}

impl Census {
    pub fn observe(&mut self, table: Table, row: &Value) {
        let entry = Entry {
            key: text(row, table.keys).unwrap_or_default(),
            fields: trimmed(table, row),
            complete: required(table).iter().all(|column| !row[*column].is_null()),
        };

        self.rows.entry(table.name).or_default().push(entry);
    }

    pub async fn gap(&self, db: &Db) -> Result<Option<String>> {
        let probes = self.probes();
        let mut found = Vec::with_capacity(probes.len());

        for probe in &probes {
            found.push(lookup(db, probe).await?);
        }

        Ok(self.verdict(&probes, &found))
    }

    pub(super) fn probes(&self) -> Vec<Probe> {
        TABLES
            .iter()
            .flat_map(|&t| self.survey(t))
            .filter(|probe| !probe.values.is_empty())
            .collect()
    }

    pub(super) fn entries(&self, table: Table) -> &[Entry] {
        self.rows.get(table.name).map_or(&[], Vec::as_slice)
    }

    fn survey(&self, t: Table) -> Vec<Probe> {
        let entries = self.entries(t);
        let absent = entries.iter().filter(|entry| !entry.complete);
        let mut probes = vec![Probe::new(
            t,
            Kind::Present,
            absent.map(|entry| entry.key.clone()).collect(),
        )];

        for &column in unique(t) {
            let found = values(entries, column);

            probes.push(Probe::new(t, Kind::Unique(column), found));
        }

        for &(column, name) in links(t) {
            if let Ok(target) = table(name) {
                let wanted = &values(entries, column) - &keys(self.entries(target));

                probes.push(Probe::new(t, Kind::Link(target), wanted));
            }
        }

        probes
    }
}

impl Entry {
    pub(super) fn field(&self, column: &str) -> Option<&str> {
        self.fields[column].as_str()
    }

    pub(super) fn name(&self) -> &str {
        NAMES
            .iter()
            .find_map(|column| self.field(column))
            .unwrap_or(&self.key)
    }
}

fn trimmed(table: Table, row: &Value) -> Value {
    let linked = links(table).iter().map(|(column, _)| *column);
    let kept = unique(table).iter().copied().chain(linked).chain(NAMES);
    let mut fields = json!({});

    for column in kept {
        if let Some(value) = text(row, column) {
            fields[column] = json!(value);
        }
    }

    fields
}

fn values(entries: &[Entry], column: &str) -> BTreeSet<String> {
    entries
        .iter()
        .filter_map(|entry| entry.field(column))
        .map(str::to_owned)
        .collect()
}

fn keys(entries: &[Entry]) -> BTreeSet<String> {
    entries
        .iter()
        .map(|entry| entry.key.clone())
        .filter(|key| !key.is_empty())
        .collect()
}

fn text(row: &Value, column: &str) -> Option<String> {
    row[column]
        .as_str()
        .filter(|value| !value.is_empty())
        .map(str::to_owned)
}
