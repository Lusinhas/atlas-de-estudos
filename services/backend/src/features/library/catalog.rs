use axum::{Json, extract::State};
use serde_json::{Value, json};
use worker::{Env, send};

use crate::platform::{
    http::{Error, Reply},
    store::Store,
};

pub async fn totals(db: &Store) -> Result<Value, Error> {
    db.one(
        "SELECT (SELECT count(*) FROM atlas_question WHERE _visible) questions,
        (SELECT count(*) FROM exams) exams,
        (SELECT count(*) FROM institutions) institutions,
        (SELECT count(*) FROM atlas_lesson) lessons,
        (SELECT count(*) FROM atlas_essay WHERE _visible) essays,
        (SELECT count(*) FROM training_tracks) trainingTracks",
        &[],
    )
    .await
}

pub async fn areas(db: &Store) -> Result<Vec<Value>, Error> {
    db.rows(
        "SELECT s.area,count(DISTINCT s.id) subjectCount,count(q.id) questionCount
        FROM subjects s LEFT JOIN questions q ON q.subject_id=s.id
        AND json_extract(q.metadata,'$.transcription.status')='verified'
        GROUP BY s.area ORDER BY s.area",
        &[],
    )
    .await
}

#[send]
pub async fn read(State(env): State<Env>) -> Reply {
    let db = Store::open(&env)?;
    let query = "SELECT i.slug,i.name,i.short_name shortName,
        (SELECT count(*) FROM exams WHERE institution_id=i.id) examCount,
        (SELECT count(*) FROM atlas_question WHERE _visible AND _board=i.slug)
            AS questionCount,
        (SELECT json_group_array(year) FROM (SELECT DISTINCT year FROM exams
            WHERE institution_id=i.id ORDER BY year DESC)) AS \"@years\"
        FROM institutions i ORDER BY i.short_name COLLATE NOCASE";
    let institutions = db.rows(query, &[]).await?;
    let query = "SELECT s.id,s.slug,s.name,s.area,s.parent_id parentId,
        count(q.id) AS questionCount
        FROM subjects s LEFT JOIN questions q ON q.subject_id=s.id
        WHERE q.id IS NULL
            OR json_extract(q.metadata,'$.transcription.status')='verified'
        GROUP BY s.id ORDER BY s.area,s.position,s.name";
    let subjects = db.rows(query, &[]).await?;
    let query =
        "SELECT _year year,count(*) count,count(*) questionCount FROM atlas_question
        WHERE _visible GROUP BY _year ORDER BY _year DESC";
    let years = db.rows(query, &[]).await?;

    Ok(Json(json!({
        "institutions": institutions,
        "subjects": subjects,
        "years": years,
        "areas": areas(&db).await?,
        "totals": totals(&db).await?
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
