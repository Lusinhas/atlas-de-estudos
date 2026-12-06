use super::Table;
use serde::{Deserialize, Serialize};
use std::collections::BTreeMap;

#[derive(Serialize, Deserialize)]
pub struct Manifest {
    pub format: String,
    pub version: u16,
    pub files: BTreeMap<String, String>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub volume: Option<Volume>,
}

#[derive(Serialize, Deserialize)]
pub struct Volume {
    pub revision: String,
    pub number: usize,
    pub section: String,
}

impl Manifest {
    pub fn new(table: Table, revision: &str, number: usize) -> Self {
        let section = table.section().to_owned();
        let path = format!("content/{section}.json");
        Self {
            format: "atlas-package".into(),
            version: 1,
            files: [(section.clone(), path)].into(),
            volume: Some(Volume {
                revision: revision.into(),
                section,
                number,
            }),
        }
    }
}
