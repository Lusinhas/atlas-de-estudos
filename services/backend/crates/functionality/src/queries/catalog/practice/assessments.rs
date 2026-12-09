use serde_json::Value;

use atlas_infrastructure::data::store::Store;
use atlas_interface::response::Failure;

pub(crate) async fn assessment(db: &Store, id: &str) -> Result<Vec<Value>, Failure> {
    db.rows(
        "SELECT json_extract(s.document,'$.assessment') AS \"@assessment\"
        FROM atlas_lesson l JOIN atlas_lesson_study s ON s.lessonId = l.id
        WHERE l.id=?",
        &[id],
    )
    .await
}

pub(crate) async fn answer_key(db: &Store, key: &str) -> Result<Vec<Value>, Failure> {
    db.rows("SELECT id FROM atlas_answer_key WHERE sourceKey=?", &[key])
        .await
}
