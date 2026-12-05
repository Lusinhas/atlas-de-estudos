use axum::{Json, extract::State};
use serde_json::{Value, json};
use worker::{Env, send};

use crate::platform::{
    http::{Error, Reply},
    store::Store,
};

const TOTALS: &str = "SELECT
    (SELECT count(*) FROM atlas_verified_question) questions,
    (SELECT count(*) FROM atlas_listed_exam) exams,
    (SELECT count(*) FROM institutions) institutions,
    (SELECT count(*) FROM atlas_lesson WHERE courseSlug<>'estrategias-de-prova') lessons,
    (SELECT count(*) FROM essay_prompts WHERE CASE WHEN json_valid(metadata)
        THEN metadata ->> '$.transcription.status' END='verified') essays,
    (SELECT count(*) FROM training_tracks) trainingTracks";

const AREAS: &str = "SELECT s.area,count(DISTINCT s.id) subjectCount,
    count(q.id) questionCount FROM subjects s
    LEFT JOIN atlas_verified_question q ON q.subject_id=s.id
    GROUP BY s.area ORDER BY s.area";

const INSTITUTIONS: &str = r#"WITH question_counts AS (
        SELECT b.board,count(*) total FROM atlas_verified_question q
        JOIN atlas_exam_board b ON b.examId=q.exam_id GROUP BY b.board
    ), editions AS MATERIALIZED (
        SELECT b.board,e.year FROM atlas_listed_exam e
        JOIN atlas_exam_board b ON b.examId=e.id
    )
    SELECT i.slug,i.name,i.short_name shortName,
        (SELECT count(*) FROM editions WHERE board=i.slug) examCount,
        coalesce(q.total,0) questionCount,
        (SELECT json_group_array(year) FROM (SELECT DISTINCT year
            FROM editions WHERE board=i.slug ORDER BY year DESC)) AS "@years"
    FROM institutions i LEFT JOIN question_counts q ON q.board=i.slug
    ORDER BY i.short_name COLLATE NOCASE"#;

const SUBJECTS: &str = "SELECT s.id,s.slug,s.name,s.area,s.parent_id parentId,
    count(q.id) AS questionCount FROM subjects s
    LEFT JOIN questions q ON q.subject_id=s.id
    WHERE q.id IS NULL OR json_extract(q.metadata,'$.transcription.status')='verified'
    GROUP BY s.id ORDER BY s.position,s.name";

const YEARS: &str = "SELECT e.year,count(*) count,count(*) questionCount
    FROM atlas_verified_question q JOIN exams e ON e.id=q.exam_id
    GROUP BY e.year ORDER BY e.year DESC";

pub async fn summary(db: &Store) -> Result<(Value, Vec<Value>), Error> {
    let [totals, areas] = db.batch([(TOTALS, &[]), (AREAS, &[])]).await?;

    Ok((totals.into_iter().next().ok_or_else(Error::missing)?, areas))
}

#[send]
pub async fn read(State(env): State<Env>) -> Reply {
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

    Ok(Json(json!({
        "institutions": institutions,
        "subjects": subjects,
        "years": years,
        "areas": areas,
        "totals": totals.into_iter().next().ok_or_else(Error::missing)?
    })))
}

#[send]
pub async fn institutions(State(env): State<Env>) -> Reply {
    let items = Store::open(&env)?
        .rows(
            "SELECT slug,short_name shortName FROM institutions
            ORDER BY short_name COLLATE NOCASE",
            &[],
        )
        .await?;

    Ok(Json(json!({ "items": items })))
}
