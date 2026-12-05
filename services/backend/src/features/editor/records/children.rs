use serde_json::{Value, json};
use std::collections::HashSet;
use worker::D1PreparedStatement;

use crate::features::editor::fields::decode;
use crate::platform::crypto::random;
use crate::platform::http::request::field;
use crate::platform::http::response::{Failure, Result};
use crate::platform::store::Db;

pub async fn list(db: &Db, id: &str, table: &str, order: &str) -> Result<Value> {
    let sql = format!("SELECT * FROM {table} WHERE question_id=? ORDER BY {order}");
    Ok(json!(
        db.rows(&sql, &[json!(id)])
            .await?
            .iter()
            .map(decode)
            .collect::<Vec<_>>()
    ))
}

pub fn replace(db: &Db, id: &str, data: &Value) -> Result<Vec<D1PreparedStatement>> {
    let mut changes = vec![];

    if let Some(v) = data.get("choices") {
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

    if let Some(v) = data.get("solutions") {
        let list = v
            .as_array()
            .filter(|a| a.len() <= 30)
            .ok_or_else(Failure::input)?;

        changes.push(db.sql(
            "DELETE FROM question_solutions WHERE question_id=?",
            &[json!(id)],
        )?);

        for sol in list {
            if !sol["steps"].is_array() {
                return Err(Failure::input());
            }

            changes.push(db.sql("INSERT INTO question_solutions (id,question_id,title,
                steps,why,parts,source_provider,source_url,source_page,author,kind,created_at)
                VALUES (?,?,?,?,?,?,?,?,?,?,coalesce(?,'editorial'),strftime('%Y-%m-%dT%H:%M:%fZ','now'))",
                &[json!(random(16)),json!(id),sol["title"].clone(),sol["steps"].clone(),
                sol["why"].clone(),sol.get("parts").cloned().unwrap_or(json!([])),
                sol["sourceProvider"].clone(),sol["sourceUrl"].clone(),sol["sourcePage"].clone(),
                sol["author"].clone(),sol["kind"].clone()])?);
        }

        changes.push(db.sql(
            "UPDATE questions SET has_solution=? WHERE id=?",
            &[json!(!list.is_empty()), json!(id)],
        )?);
    }

    Ok(changes)
}
