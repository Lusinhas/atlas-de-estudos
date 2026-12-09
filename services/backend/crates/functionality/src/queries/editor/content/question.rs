use serde_json::{Value, json};
use worker::D1PreparedStatement;

use atlas_infrastructure::queries::Db;
use atlas_infrastructure::services::crypto::random;
use atlas_interface::models::Result;

pub(crate) fn choices(
    db: &Db,
    batch: &mut Vec<D1PreparedStatement>,
    id: &str,
    choices: &[Value],
) -> Result<()> {
    batch.push(db.sql(
        "DELETE FROM question_choices WHERE question_id = ?",
        &[json!(id)],
    )?);

    for (position, choice) in choices.iter().enumerate() {
        let asset = &choice["assetId"];
        if !asset.is_null() {
            batch.push(db.guard(
                "SELECT id FROM assets WHERE id = ?",
                std::slice::from_ref(asset),
            )?);
        }

        batch.push(db.sql(
            "INSERT INTO question_choices (
                id, question_id, letter, content, asset_id, position
             ) VALUES (?, ?, ?, ?, ?, ?)",
            &[
                json!(random(16)),
                json!(id),
                choice["letter"].clone(),
                choice["content"].clone(),
                asset.clone(),
                json!(position),
            ],
        )?);
    }

    Ok(())
}

pub(crate) fn solution(
    db: &Db,
    batch: &mut Vec<D1PreparedStatement>,
    id: &str,
    solution: &Value,
) -> Result<()> {
    batch.push(db.sql(
        "DELETE FROM question_solutions WHERE question_id = ?",
        &[json!(id)],
    )?);

    let present = !solution.is_null();
    if present {
        batch.push(db.sql(
            "INSERT INTO question_solutions (
                id, question_id, title, steps, why, parts, source_provider, source_url,
                source_page, author, kind, created_at
             ) VALUES (
                ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, coalesce(?, 'editorial'),
                strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
             )",
            &[
                json!(random(16)),
                json!(id),
                solution["title"].clone(),
                solution["steps"].clone(),
                solution["why"].clone(),
                solution.get("parts").cloned().unwrap_or_else(|| json!([])),
                solution["sourceProvider"].clone(),
                solution["sourceUrl"].clone(),
                solution["sourcePage"].clone(),
                solution["author"].clone(),
                solution["kind"].clone(),
            ],
        )?);
    }

    batch.push(db.sql(
        "UPDATE questions SET has_solution = ? WHERE id = ?",
        &[json!(present), json!(id)],
    )?);

    Ok(())
}
