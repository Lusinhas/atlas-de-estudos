use super::restore::upsert;
use crate::models::editor::archive::table;
use crate::services::editor::intake::normalize;
use atlas_infrastructure::queries::Db;
use atlas_infrastructure::services::crypto::hash;
use atlas_interface::models::{Failure, Result};
use serde_json::{Value, json};
use worker::D1PreparedStatement;

pub fn children(
    db: &Db,
    question: &Value,
    data: &Value,
    date: &str,
) -> Result<Vec<D1PreparedStatement>> {
    let mut writes = vec![];
    let solutions = data.get("solutions").cloned().or_else(|| {
        data.get("solution")
            .map(|s| if s.is_null() { json!([]) } else { json!([s]) })
    });

    for (name, values) in [
        ("question_choices", data.get("choices")),
        ("question_solutions", solutions.as_ref()),
    ] {
        let Some(values) = values else { continue };
        let values = values.as_array().ok_or_else(Failure::input)?;
        if name == "question_solutions" && values.len() > 1 {
            return Err(Failure::input());
        }

        let section = table(name)?;
        let id = &question["id"];

        writes.push(db.sql(
            &format!("DELETE FROM {name} WHERE question_id=?"),
            std::slice::from_ref(id),
        )?);

        for (i, source) in values.iter().enumerate() {
            let mut source = source.clone();

            if !source.is_object() {
                return Err(Failure::input());
            }

            source["questionId"] = id.clone();

            if source["id"].is_null() {
                source["id"] = json!(hash(format!("{id}/{name}/{i}").as_bytes()));
            }

            let row = normalize(section, &source, date)?;

            writes.push(db.guard(
                &format!(
                    "SELECT 1 WHERE NOT EXISTS
                (SELECT 1 FROM {name} WHERE id=? AND question_id<>?)"
                ),
                &[row["id"].clone(), id.clone()],
            )?);
            writes.extend(upsert(db, section, &row, None)?);
        }
    }

    Ok(writes)
}
