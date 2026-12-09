use serde_json::Value;

use atlas_infrastructure::data::store::Store;
use atlas_interface::response::Failure;

const DETAIL: &str = r#"
    SELECT l.*, r.content AS "@content", s.document AS "@study"
    FROM atlas_lesson l
    JOIN lessons r ON r.id = l.id
    LEFT JOIN atlas_lesson_study s ON s.lessonId = l.id
    WHERE (l.id = ?1 OR l.slug = ?1 OR l.urlSlug = ?1)
        AND (?2 = '' OR l.courseSlug = ?2)
        AND (?3 = '' OR (l.courseSlug = ?4) = (?3 = 'strategy'))
    ORDER BY l.position
    LIMIT 1
"#;

pub(crate) async fn lesson(db: &Store, bindings: &[&str; 4]) -> Result<Value, Failure> {
    db.one(DETAIL, bindings).await
}
