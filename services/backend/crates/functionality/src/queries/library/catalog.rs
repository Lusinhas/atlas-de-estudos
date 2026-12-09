use serde_json::Value;

use atlas_infrastructure::queries::Store;
use atlas_interface::models::Failure;

const TOTALS: &str = "
    SELECT
        (SELECT count(*) FROM atlas_verified_question) questions,
        (SELECT count(*) FROM atlas_listed_exam) exams,
        (SELECT count(*) FROM institutions) institutions,
        (
            SELECT count(*)
            FROM atlas_lesson
            WHERE courseSlug <> 'estrategias-de-prova'
        ) lessons,
        (
            SELECT count(*)
            FROM essay_prompts
            WHERE CASE
                WHEN json_valid(metadata) THEN metadata ->> '$.transcription.status'
            END = 'verified'
        ) essays,
        (SELECT count(*) FROM training_tracks) trainingTracks
";

const AREAS: &str = r#"
    WITH counts AS MATERIALIZED (
        SELECT subject_id, count(*) n
        FROM atlas_verified_question
        WHERE subject_id IS NOT NULL
        GROUP BY subject_id
    )
    SELECT
        s.area,
        s.area AS slug,
        coalesce(a.name, s.area) AS name,
        a.icon AS "@icon",
        count(*) subjectCount,
        coalesce(sum(q.n), 0) questionCount
    FROM subjects s
    LEFT JOIN counts q ON q.subject_id = s.id
    LEFT JOIN atlas_area a ON a.slug = s.area
    GROUP BY s.area
    ORDER BY a.position IS NULL, a.position, name, s.area
"#;

const INSTITUTIONS: &str = r#"
    WITH by_exam AS MATERIALIZED (
        SELECT exam_id, count(*) n
        FROM atlas_verified_question
        GROUP BY exam_id
    ), question_counts AS (
        SELECT b.board, sum(q.n) total
        FROM by_exam q
        JOIN atlas_exam_board b ON b.examId = q.exam_id
        GROUP BY b.board
    ), editions AS MATERIALIZED (
        SELECT b.board, e.year
        FROM atlas_listed_exam e
        JOIN atlas_exam_board b ON b.examId = e.id
    )
    SELECT
        i.slug,
        i.name,
        i.short_name shortName,
        (SELECT count(*) FROM editions WHERE board = i.slug) examCount,
        coalesce(q.total, 0) questionCount,
        (
            SELECT json_group_array(year)
            FROM (
                SELECT DISTINCT year
                FROM editions
                WHERE board = i.slug
                ORDER BY year DESC
            )
        ) AS "@years"
    FROM institutions i
    LEFT JOIN question_counts q ON q.board = i.slug
    ORDER BY i.short_name COLLATE NOCASE
"#;

const SUBJECTS: &str = r#"
    WITH counts AS MATERIALIZED (
        SELECT subject_id, count(*) n
        FROM atlas_verified_question
        WHERE subject_id IS NOT NULL
        GROUP BY subject_id
    )
    SELECT
        s.id, s.slug, s.name, s.area,
        s.parent_id parentId,
        coalesce(q.n, 0) AS questionCount,
        CASE WHEN s.area <> '' THEN json_object(
            'slug', s.area,
            'name', coalesce(a.name, s.area),
            'icon', json(a.icon)
        ) END AS "@category"
    FROM subjects s
    LEFT JOIN counts q ON q.subject_id = s.id
    LEFT JOIN atlas_area a ON a.slug = s.area
    ORDER BY s.position, s.name
"#;

const YEARS: &str = "
    WITH counts AS MATERIALIZED (
        SELECT exam_id, count(*) n
        FROM atlas_verified_question
        GROUP BY exam_id
    )
    SELECT
        e.year,
        sum(q.n) count,
        sum(q.n) questionCount
    FROM counts q
    JOIN exams e ON e.id = q.exam_id
    GROUP BY e.year
    ORDER BY e.year DESC
";

pub(crate) async fn summary(db: &Store) -> Result<(Value, Vec<Value>), Failure> {
    let [totals, areas] = db.batch([(TOTALS, &[]), (AREAS, &[])]).await?;

    Ok((
        totals.into_iter().next().ok_or_else(Failure::missing)?,
        areas,
    ))
}

pub(crate) async fn overview(db: &Store) -> Result<[Vec<Value>; 5], Failure> {
    db.batch([
        (INSTITUTIONS, &[]),
        (SUBJECTS, &[]),
        (YEARS, &[]),
        (AREAS, &[]),
        (TOTALS, &[]),
    ])
    .await
}

pub(crate) async fn institutions(db: &Store) -> Result<Vec<Value>, Failure> {
    db.rows(
        "
            SELECT slug, short_name shortName
            FROM institutions
            ORDER BY short_name COLLATE NOCASE
        ",
        &[],
    )
    .await
}
