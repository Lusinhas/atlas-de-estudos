use serde_json::Value;

use atlas_infrastructure::queries::Store;
use atlas_interface::models::Failure;

pub(super) const TOTALS: &str = "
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

pub(super) const AREAS: &str = r#"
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

pub(super) const YEARS: &str = "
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
