use serde_json::{Value, json};
use worker::D1PreparedStatement;

use atlas_infrastructure::queries::Db;
use atlas_infrastructure::services::crypto::random;
use atlas_interface::models::{Failure, Result};

const UNREFERENCED: &str = "
    SELECT 1 WHERE NOT EXISTS (
        SELECT 1 FROM (
            SELECT doc FROM (
                SELECT content AS doc FROM lessons
                UNION ALL SELECT statement FROM questions
                UNION ALL SELECT context FROM questions
                UNION ALL SELECT content FROM question_choices
                UNION ALL SELECT steps FROM question_solutions
            )
            UNION ALL SELECT doc FROM (
                SELECT parts AS doc FROM question_solutions
                UNION ALL SELECT context FROM essay_prompts
                UNION ALL SELECT content FROM essay_models
                UNION ALL SELECT document FROM lesson_studies
                UNION ALL SELECT metadata FROM questions
            )
            UNION ALL SELECT metadata FROM essay_prompts
        )
        JOIN json_tree(CASE WHEN json_valid(doc) THEN doc ELSE json_array(doc) END) j
        WHERE (instr(doc, ?1) > 0 OR instr(doc, ?2) > 0)
          AND j.type = 'text'
          AND (j.value IN (?1, ?2) OR instr(j.value, '/api/assets/' || ?1) > 0)
    )
";

pub(crate) async fn reserve(db: &Db, key: &str) -> Result<String> {
    let location = format!("@atlas/upload/{}", random(24));
    db.run(
        "INSERT INTO asset_uploads(location,key,abandoned,next_check_at)
        VALUES (?,?,0,(unixepoch()+3600)*1000)",
        &[json!(location), json!(key)],
    )
    .await?;

    Ok(location)
}

pub(crate) async fn retire(
    db: &Db,
    id: &str,
    row: &Value,
) -> Result<Vec<D1PreparedStatement>> {
    let key = row["key"].as_str().ok_or_else(Failure::missing)?;
    let guard = db.guard(UNREFERENCED, &[json!(key), json!(id)])?;
    let journal = db.sql(
        "INSERT INTO asset_uploads(location, key, abandoned, next_check_at)
         SELECT coalesce(object_key, key), key, 1, unixepoch() * 1000
         FROM assets
         WHERE id = ?
         ON CONFLICT(location) DO UPDATE SET
             abandoned = 1,
             next_check_at = excluded.next_check_at",
        &[json!(id)],
    )?;

    Ok(vec![guard, journal])
}
