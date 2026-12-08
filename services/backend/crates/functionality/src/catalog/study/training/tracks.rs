use axum::{
    Json,
    extract::{Path, State},
};
use serde_json::{Value, json};
use worker::{Env, send};

use atlas_infrastructure::data::store::{Store, text};
use atlas_interface::Reply;

pub async fn all(db: &Store) -> Result<Vec<Value>, atlas_interface::response::Failure> {
    db.rows("SELECT * FROM atlas_track ORDER BY position, title", &[])
        .await
}

#[send]
pub async fn browse(State(env): State<Env>) -> Reply {
    Ok(Json(json!({ "items": all(&Store::open(&env)?).await? })))
}

#[send]
pub async fn read(State(env): State<Env>, Path(id): Path<String>) -> Reply {
    let db = Store::open(&env)?;
    let track = db
        .one(
            "SELECT * FROM atlas_track WHERE id = ?1 OR slug = ?1",
            &[&id],
        )
        .await?;
    let id = text(&track, "id");
    let course = crate::catalog::study::courses::detail(&db, text(&track, "slug"))
        .await
        .ok();
    let mut stages = db
        .rows(
            "
                SELECT
                    id, title, slug, description,
                    row_number() OVER (ORDER BY position, id) - 1 position
                FROM training_stages
                WHERE track_id = ?
                ORDER BY position, id
            ",
            &[id],
        )
        .await?;
    let sql = r#"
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
    let items = db.rows(sql, &[id]).await?;

    for s in &mut stages {
        s["items"] = super::schedule::arrange(
            s,
            course.as_ref().unwrap_or(&Value::Null),
            &items,
        )
        .into();
    }

    Ok(Json(json!({ "track": track, "stages": stages })))
}

#[send]
pub async fn surprise(State(env): State<Env>, Path(course): Path<String>) -> Reply {
    let db = Store::open(&env)?;
    let items = db
        .rows(
            "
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
            ",
            &[&course],
        )
        .await?;

    Ok(Json(json!({ "items": items })))
}
