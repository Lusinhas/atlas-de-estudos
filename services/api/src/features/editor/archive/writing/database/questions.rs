use serde_json::{Map, Value};
use sha2::{Digest, Sha256};

use super::super::super::format::Section;
use super::super::package::SectionRows;
use super::restore::Rejected;

pub fn attach(
    section: Section,
    rows: Vec<Map<String, Value>>,
) -> Result<SectionRows, Rejected> {
    if section.name != "questions" {
        return Ok(vec![(section, rows)]);
    }
    let mut choices = Vec::new();
    let mut solutions = Vec::new();
    for row in &rows {
        let id = row["id"]
            .as_str()
            .filter(|id| !id.is_empty())
            .ok_or(Rejected::Invalid)?;
        if let Some(options) = row.get("choices") {
            let entries = options.as_array().ok_or(Rejected::Invalid)?;
            for (index, option) in entries.iter().enumerate() {
                let mut data = option.as_object().ok_or(Rejected::Invalid)?.clone();
                let letter = data["letter"]
                    .as_str()
                    .filter(|value| !value.is_empty())
                    .ok_or(Rejected::Invalid)?
                    .to_owned();
                prepare(&mut data, id, &format!("choice-{letter}"));
                data.entry("position".to_owned())
                    .or_insert(Value::from(index));
                choices.push(data);
            }
        }
        if let Some(value) = row.get("solution").filter(|value| !value.is_null()) {
            let mut data = value.as_object().ok_or(Rejected::Invalid)?.clone();
            prepare(&mut data, id, "solution");
            solutions.push(data);
        }
    }

    let mut result = vec![(section, rows)];
    if !choices.is_empty() {
        result.push((
            Section {
                name: "questions",
                table: "question_choices",
                key: &["id"],
            },
            choices,
        ));
    }
    if !solutions.is_empty() {
        result.push((
            Section {
                name: "questions",
                table: "question_solutions",
                key: &["id"],
            },
            solutions,
        ));
    }

    Ok(result)
}

fn prepare(row: &mut Map<String, Value>, parent: &str, part: &str) {
    row.remove("questionId");
    row.insert("question_id".into(), Value::String(parent.into()));
    if !row.contains_key("id") {
        let digest = Sha256::digest(
            format!("atlas-archive-question\0{parent}\0{part}").as_bytes(),
        );
        let mut bytes = [0u8; 16];
        bytes.copy_from_slice(&digest[..16]);
        let id = uuid::Builder::from_custom_bytes(bytes).into_uuid();
        row.insert("id".into(), Value::String(id.to_string()));
    }
}
