use serde_json::Value;

use atlas_infrastructure::data::store::Store;
use atlas_interface::response::Failure;

const STAGES: &str = "
    SELECT
        id, title, slug, description,
        row_number() OVER (ORDER BY position, id) - 1 position
    FROM training_stages
    WHERE track_id = ?
    ORDER BY position, id
";

const ITEMS: &str = r#"
    SELECT
        a.id, a.position, a.kind, a.note, a.stage_id stageId,
        CASE WHEN l.id IS NOT NULL THEN json_object(
            'id', l.id,
            'title', l.title,
            'kind', l.kind,
            'slug', l.slug,
            'urlSlug', l.urlSlug,
            'courseSlug', l.courseSlug,
            'readingMinutes', l.readingMinutes
        ) END AS "@lesson",
        CASE WHEN q.id IS NOT NULL THEN json_object(
            'id', q.id,
            'number', q.number,
            'title', substr(q.title, 1, 200),
            'exam', json_object(
                'id', q._exam,
                'institution', json(q."@institution"),
                'year', q._year,
                'title', json_extract(q."@exam", '$.title')
            ),
            'kind', q.kind
        ) END AS "@question",
        CASE WHEN e.id IS NOT NULL THEN json_object(
            'id', e.id,
            'title', e.title,
            'slug', e.slug,
            'theme', e.theme,
            'year', e.year
        ) END AS "@essay"
    FROM training_items a
    JOIN training_stages s ON a.stage_id = s.id
    LEFT JOIN atlas_lesson l ON l.id = a.lesson_id
    LEFT JOIN atlas_question q ON q.id = a.question_id AND q._visible
    LEFT JOIN atlas_essay e ON e.id = a.essay_prompt_id AND e._visible
    WHERE s.track_id = ? AND coalesce(l.id, q.id, e.id) IS NOT NULL
    ORDER BY a.position, a.id
"#;

const SURPRISE: &str = "
    SELECT l.id lessonId, l.title, l.urlSlug, l.slug
    FROM atlas_lesson l
    JOIN atlas_lesson_study s ON s.lessonId = l.id
    WHERE l.courseSlug = ?
        AND json_array_length(s.document, '$.assessment') = 3
        AND NOT EXISTS (
            SELECT 1
            FROM json_each(s.document, '$.assessment') a
            LEFT JOIN atlas_answer_key k
                ON k.sourceKey = json_extract(a.value, '$.sourceKey')
            WHERE json_type(a.value, '$.sourceKey') = 'text'
                AND k.id IS NULL
        )
    ORDER BY random()
    LIMIT 5
";

pub(crate) async fn all(db: &Store) -> Result<Vec<Value>, Failure> {
    db.rows("SELECT * FROM atlas_track ORDER BY position, title", &[])
        .await
}

pub(crate) async fn track(db: &Store, id: &str) -> Result<Value, Failure> {
    db.one(
        "SELECT * FROM atlas_track WHERE id = ?1 OR slug = ?1",
        &[id],
    )
    .await
}

pub(crate) async fn stages(db: &Store, id: &str) -> Result<Vec<Value>, Failure> {
    db.rows(STAGES, &[id]).await
}

pub(crate) async fn items(db: &Store, id: &str) -> Result<Vec<Value>, Failure> {
    db.rows(ITEMS, &[id]).await
}

pub(crate) async fn surprise(db: &Store, course: &str) -> Result<Vec<Value>, Failure> {
    db.rows(SURPRISE, &[course]).await
}
