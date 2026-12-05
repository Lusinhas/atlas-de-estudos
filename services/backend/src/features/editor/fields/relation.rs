use crate::platform::http::response::Result;
use crate::platform::store::Db;
use serde_json::{Value, json};
use std::collections::BTreeMap;
use worker::D1PreparedStatement;

pub fn check_links(
    db: &Db,
    values: &BTreeMap<String, Value>,
) -> Result<Vec<D1PreparedStatement>> {
    let mut guards = vec![];

    for (field, table) in [
        ("institution_id", "institutions"),
        ("module_id", "modules"),
        ("exam_id", "exams"),
        ("subject_id", "subjects"),
        ("topic_id", "subjects"),
        ("cover_asset_id", "assets"),
        ("asset_id", "assets"),
    ] {
        if let Some(id) = values.get(field).filter(|s| !s.is_null()) {
            guards.push(db.guard(
                &format!("SELECT 1 FROM {table} WHERE id=?"),
                std::slice::from_ref(id),
            )?);
        }
    }

    Ok(guards)
}

pub fn removable(db: &Db, name: &str, id: &str) -> Result<D1PreparedStatement> {
    let links = match name {
        "questions" => "SELECT 1 FROM training_items WHERE question_id=?1",
        "lessons" => {
            "SELECT 1 FROM training_items WHERE lesson_id=?1 UNION ALL
            SELECT 1 FROM course_lessons WHERE lesson_id=?1"
        }
        "essays" => {
            "SELECT 1 FROM essay_models WHERE prompt_id=?1 UNION ALL
            SELECT 1 FROM training_items WHERE essay_prompt_id=?1"
        }
        "exams" => "SELECT 1 FROM questions WHERE exam_id=?1",
        "assets" => {
            "SELECT 1 FROM courses WHERE cover_asset_id=?1 UNION ALL
            SELECT 1 FROM lessons WHERE cover_asset_id=?1 UNION ALL
            SELECT 1 FROM essay_prompts WHERE cover_asset_id=?1 UNION ALL
            SELECT 1 FROM question_choices WHERE asset_id=?1 UNION ALL
            SELECT 1 FROM training_tracks WHERE cover_asset_id=?1"
        }
        "institutions" => {
            "SELECT 1 FROM exams WHERE institution_id=?1 UNION ALL
            SELECT 1 FROM essay_prompts WHERE institution_id=?1 UNION ALL
            SELECT 1 FROM essay_models WHERE institution_id=?1"
        }
        _ => "SELECT 1 WHERE ?1 IS NULL",
    };
    db.guard(
        &format!("SELECT 1 WHERE NOT EXISTS ({links})"),
        &[json!(id)],
    )
}
