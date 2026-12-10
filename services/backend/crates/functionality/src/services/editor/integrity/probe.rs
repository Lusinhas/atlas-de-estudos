use serde_json::{Value, json};
use std::collections::{BTreeMap, BTreeSet};

use crate::models::editor::archive::Table;
use crate::queries::editor::integrity::presence;
use atlas_infrastructure::queries::Db;
use atlas_interface::models::Result;

pub type Found = BTreeMap<String, String>;

#[derive(Clone, Copy)]
pub enum Kind {
    Present,
    Unique(&'static str),
    Link(Table),
}

pub struct Probe {
    pub table: Table,
    pub kind: Kind,
    pub values: BTreeSet<String>,
}

impl Probe {
    pub fn new(table: Table, kind: Kind, values: BTreeSet<String>) -> Self {
        Self {
            table,
            kind,
            values,
        }
    }

    pub fn sql(&self) -> String {
        let t = self.table;

        match self.kind {
            Kind::Present => presence(t.name, t.keys, t.keys),
            Kind::Unique(column) => presence(t.name, column, t.keys),
            Kind::Link(target) => presence(target.name, target.keys, target.keys),
        }
    }

    pub fn argument(&self) -> Value {
        json!(json!(self.values).to_string())
    }
}

pub async fn lookup(db: &Db, probe: &Probe) -> Result<Found> {
    let rows = db.rows(&probe.sql(), &[probe.argument()]).await?;

    Ok(rows
        .iter()
        .filter_map(|row| {
            let value = row["value"].as_str()?.to_owned();

            Some((value, row["owner"].as_str()?.to_owned()))
        })
        .collect())
}
