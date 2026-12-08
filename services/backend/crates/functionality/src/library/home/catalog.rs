use axum::{Extension, Json, extract::State};
use serde_json::{Value, json};
use worker::{Env, send};

use crate::library::sections::{Section, Visibility};
use atlas_infrastructure::data::store::Store;
use atlas_interface::{Reply, response::Failure};

const COUNTERS: [(&str, Section); 5] = [
    ("questions", Section::Questions),
    ("exams", Section::Exams),
    ("lessons", Section::Lessons),
    ("essays", Section::Writing),
    ("trainingTracks", Section::Training),
];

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

pub async fn summary(db: &Store) -> Result<(Value, Vec<Value>), Failure> {
    let [totals, areas] = db.batch([(TOTALS, &[]), (AREAS, &[])]).await?;

    Ok((
        totals.into_iter().next().ok_or_else(Failure::missing)?,
        areas,
    ))
}

#[send]
pub async fn read(
    State(env): State<Env>,
    Extension(view): Extension<Visibility>,
) -> Reply {
    let db = Store::open(&env)?;
    let [institutions, subjects, years, areas, totals] = db
        .batch([
            (INSTITUTIONS, &[]),
            (SUBJECTS, &[]),
            (YEARS, &[]),
            (AREAS, &[]),
            (TOTALS, &[]),
        ])
        .await?;
    let mut totals = totals.into_iter().next().ok_or_else(Failure::missing)?;
    redact(&mut totals, view);

    Ok(Json(json!({
        "institutions": institutions,
        "subjects": subjects,
        "years": years,
        "areas": areas,
        "totals": totals
    })))
}

pub(super) fn redact(totals: &mut Value, view: Visibility) {
    for (key, section) in COUNTERS {
        if !view.shows(section) {
            totals[key] = json!(0);
        }
    }
}

#[send]
pub async fn institutions(State(env): State<Env>) -> Reply {
    let items = Store::open(&env)?
        .rows(
            "
                SELECT slug, short_name shortName
                FROM institutions
                ORDER BY short_name COLLATE NOCASE
            ",
            &[],
        )
        .await?;

    Ok(Json(json!({ "items": items })))
}
