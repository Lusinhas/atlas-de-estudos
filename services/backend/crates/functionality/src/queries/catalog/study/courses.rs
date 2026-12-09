use serde_json::Value;

use atlas_infrastructure::data::store::Store;
use atlas_interface::response::Failure;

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

pub(crate) async fn course(db: &Store, slug: &str) -> Result<[Vec<Value>; 3], Failure> {
    db.batch([(COURSE, &[slug]), (STAGES, &[slug]), (MEMBERS, &[slug])])
        .await
}
