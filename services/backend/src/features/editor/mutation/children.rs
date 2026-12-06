use serde_json::{Value, json};
use std::collections::HashSet;
use worker::D1PreparedStatement;

use crate::platform::crypto::random;
use crate::platform::store::Db;
use crate::transport::request::field;
use crate::transport::response::{Failure, Result};

pub fn replace(
    db: &Db,
    id: &str,
    data: &Value,
    previous: Option<&Value>,
) -> Result<Vec<D1PreparedStatement>> {
    let mut changes = vec![];
    if let Some(v) = data.get("choices")
        && previous.and_then(|old| old.get("choices")) != Some(v)
    {
        let choices = v
            .as_array()
            .filter(|a| a.len() <= 30)
            .ok_or_else(Failure::input)?;

        changes.push(db.sql(
            "DELETE FROM question_choices WHERE question_id=?",
            &[json!(id)],
        )?);

        let mut letters = HashSet::new();

        for (i, c) in choices.iter().enumerate() {
            let letter = field(c, "letter", 8)?;

            if !letters.insert(letter) || !c["content"].is_array() {
                return Err(Failure::input());
            }

            if !c["assetId"].is_null() {
                changes.push(db.guard(
                    "SELECT id FROM assets WHERE id=?",
                    &[c["assetId"].clone()],
                )?);
            }

            changes.push(db.sql(
                "INSERT INTO question_choices
                (id,question_id,letter,content,asset_id,position) VALUES (?,?,?,?,?,?)",
                &[
                    json!(random(16)),
                    json!(id),
                    json!(letter),
                    c["content"].clone(),
                    c["assetId"].clone(),
                    json!(i),
                ],
            )?);
        }
    }

    if let Some(list) = solutions(data, previous)?
        && previous
            .and_then(|old| old["solutions"].as_array())
            .map(Vec::as_slice)
            != Some(list)
    {
        changes.push(db.sql(
            "DELETE FROM question_solutions WHERE question_id=?",
            &[json!(id)],
        )?);

        for sol in list {
            if !sol["steps"].is_array() {
                return Err(Failure::input());
            }

            let bindings = [
                json!(random(16)),
                json!(id),
                sol["title"].clone(),
                sol["steps"].clone(),
                sol["why"].clone(),
                sol.get("parts").cloned().unwrap_or(json!([])),
                sol["sourceProvider"].clone(),
                sol["sourceUrl"].clone(),
                sol["sourcePage"].clone(),
                sol["author"].clone(),
                sol["kind"].clone(),
            ];

            changes.push(db.sql(
                "INSERT INTO question_solutions (
                    id,question_id,title,steps,why,parts,source_provider,source_url,
                    source_page,author,kind,created_at
                ) VALUES (?,?,?,?,?,?,?,?,?,?,coalesce(?,'editorial'),
                    strftime('%Y-%m-%dT%H:%M:%fZ','now'))",
                &bindings,
            )?);
        }

        changes.push(db.sql(
            "UPDATE questions SET has_solution=? WHERE id=?",
            &[json!(!list.is_empty()), json!(id)],
        )?);
    }

    Ok(changes)
}

fn solutions<'a>(
    data: &'a Value,
    previous: Option<&Value>,
) -> Result<Option<&'a [Value]>> {
    let list = data
        .get("solutions")
        .map(|value| {
            value
                .as_array()
                .filter(|items| items.len() <= 1)
                .map(Vec::as_slice)
                .ok_or_else(Failure::input)
        })
        .transpose()?;

    let Some(solution) = data.get("solution") else {
        return Ok(list);
    };
    let single = match solution {
        Value::Null => &[][..],
        Value::Object(_) => std::slice::from_ref(solution),
        _ => return Err(Failure::input()),
    };

    match (list, previous) {
        (None, _) => Ok(Some(single)),
        (Some(items), _) if items == single => Ok(Some(items)),
        (Some(items), Some(old)) if old.get("solution") == Some(solution) => {
            Ok(Some(items))
        }
        (Some(_), Some(old)) if old.get("solutions") == data.get("solutions") => {
            Ok(Some(single))
        }
        _ => Err(Failure(
            400,
            "INVALID_INPUT",
            "As duas versões da resolução são incompatíveis.",
        )),
    }
}
