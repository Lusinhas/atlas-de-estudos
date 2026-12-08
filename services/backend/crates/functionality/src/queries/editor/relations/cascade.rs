use serde_json::{Value, json};
use worker::D1PreparedStatement;

use crate::models::editor::records::Section;
use crate::queries::editor::content::lesson;
use crate::queries::editor::media::journal::retire;
use atlas_infrastructure::data::store::Db;
use atlas_interface::response::Result;

pub(crate) async fn cascade(
    db: &Db,
    section: Section,
    id: &str,
    record: &Value,
) -> Result<Vec<D1PreparedStatement>> {
    match section.name {
        "assets" => retire(db, id, record).await,
        "questions" => ["question_choices", "question_solutions"]
            .iter()
            .map(|table| {
                db.sql(
                    &format!("DELETE FROM {table} WHERE question_id=?"),
                    &[json!(id)],
                )
            })
            .collect(),
        "lessons" => Ok(vec![lesson::forget(db, record)?]),
        "courses" => Ok(vec![db.sql(
            "DELETE FROM course_study_orders WHERE course_slug=?",
            std::slice::from_ref(&record["slug"]),
        )?]),
        _ => Ok(vec![]),
    }
}
