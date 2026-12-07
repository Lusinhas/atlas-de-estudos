mod contract;
mod guard;
mod section;
mod storage;

use serde_json::{Value, json};

use super::{Section, Visibility};

fn rows(hidden: &[Section]) -> Vec<Value> {
    Section::ALL
        .iter()
        .map(|section| {
            json!({
                "section": section.key(),
                "visible": i64::from(!hidden.contains(section))
            })
        })
        .collect()
}

fn hiding(hidden: &[Section]) -> Visibility {
    Visibility::from_rows(&rows(hidden))
}
