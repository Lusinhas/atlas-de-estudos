use axum::extract::{Path, State};
use serde_json::{Value, json};

use super::{Navigation, cards::STRATEGY_COURSE};
use atlas_infrastructure::data::store::Store;

const COURSE: &str = r#"
    SELECT
        id, slug, title, area, description,
        (
            SELECT json_object('id', id, 'key', key, 'url', url, 'alt', alt)
            FROM atlas_asset
            WHERE id = c._cover
        ) AS "@cover",
        icon AS "@icon",
        category AS "@category"
    FROM atlas_course c
    WHERE slug = ?
"#;

const STAGES: &str = "
    SELECT
        s.id, t.slug trackSlug, s.slug, s.title, s.description,
        row_number() OVER (ORDER BY s.position, s.id) - 1 position
    FROM training_stages s
    JOIN training_tracks t ON t.id = s.track_id
    WHERE t.slug = ?
    ORDER BY s.position, s.id
";

const MEMBERS: &str = r#"
    WITH course AS MATERIALIZED (
        SELECT id FROM atlas_course WHERE slug = ?1
    ), study_order AS MATERIALIZED (
        SELECT o.key position, o.value slug
        FROM course_study_orders seq, json_each(seq.lessons) o
        WHERE seq.course_slug = ?1
    ), members(id) AS (
        SELECT l.id
        FROM modules m
        JOIN lessons l ON l.module_id = m.id
        WHERE m.course_id = (SELECT id FROM course)

        UNION

        SELECT lesson_id
        FROM course_lessons
        WHERE course_id = (SELECT id FROM course)

        UNION

        SELECT l.id
        FROM study_order o
        JOIN lessons l ON l.slug = o.slug
    )
    SELECT
        l.id, l.slug, l.title, l.subtitle, l.kind, l.position,
        l.readingMinutes, l.publishedAt, l.coverAssetId, l."@cover",
        l.excerpt, l.courseSlug, l."@course", l."@module", l.urlSlug,
        coalesce(o.position, cl.position) sequence,
        (
            SELECT json_group_array(DISTINCT s.id)
            FROM training_items i
            JOIN training_stages s ON s.id = i.stage_id
            JOIN training_tracks t ON t.id = s.track_id
            WHERE i.lesson_id = l.id AND t.slug = ?1
        ) AS "@stageIds"
    FROM members m
    JOIN atlas_lesson l ON l.id = m.id
    LEFT JOIN course_lessons cl
        ON cl.lesson_id = l.id AND cl.course_id = (SELECT id FROM course)
    LEFT JOIN study_order o ON o.slug = l.slug
    ORDER BY sequence IS NULL, sequence, l._modulePosition, l.position, l.id
"#;

#[worker::send]
pub async fn read(
    State(env): State<worker::Env>,
    Path(slug): Path<String>,
) -> atlas_interface::Reply {
    if slug == STRATEGY_COURSE {
        return Err(atlas_interface::response::Failure::missing());
    }

    Ok(axum::Json(detail(&Store::open(&env)?, &slug).await?))
}

pub async fn detail(
    db: &Store,
    slug: &str,
) -> Result<Value, atlas_interface::response::Failure> {
    let [courses, mut stages, rows] = db
        .batch([(COURSE, &[slug]), (STAGES, &[slug]), (MEMBERS, &[slug])])
        .await?;
    let mut course = courses
        .into_iter()
        .next()
        .ok_or_else(atlas_interface::response::Failure::missing)?;

    course["readingMinutes"] = json!(minutes(&rows));
    let complements = super::stages::arrange(&mut stages, rows);

    Ok(json!({
        "course": course,
        "stages": stages,
        "complements": complements
    }))
}

pub(crate) fn minutes(lessons: &[Value]) -> i64 {
    lessons
        .iter()
        .filter_map(|lesson| lesson["readingMinutes"].as_i64())
        .sum()
}

pub fn navigation(course: &Value, id: &str) -> Navigation {
    let stages = course["stages"].as_array().into_iter().flatten();
    let sequence = stages.flat_map(|stage| {
        stage["lessons"]
            .as_array()
            .into_iter()
            .flatten()
            .map(move |lesson| (lesson, Some(stage)))
    });

    Navigation::find(id, sequence)
        .or_else(|| {
            let supplements = course["complements"].as_array().into_iter().flatten();
            Navigation::find(id, supplements.map(|lesson| (lesson, None)))
        })
        .unwrap_or_default()
}
