use serde_json::{Value, json};
use worker::{D1Database, Result};

use super::counts::{areas, counts};
use crate::platform::database::rows;

pub async fn institutions(db: &D1Database) -> Result<Value> {
    let items = rows(
        db,
        "SELECT json_object('slug',slug,'shortName',short_name) AS data
        FROM institutions ORDER BY slug",
        &[],
    )
    .await?;
    Ok(json!({"items":items}))
}

pub async fn catalog(db: &D1Database) -> Result<Value> {
    let boards = rows(
        db,
        "WITH exam_counts AS (SELECT institution_id AS id,count(*) AS count
      FROM exams GROUP BY institution_id), question_counts AS (
      SELECT e.institution_id AS id,count(*) AS count FROM student_questions q
      JOIN exams e ON e.id=q.exam_id WHERE q.kind<>'redacao' GROUP BY e.institution_id)
      SELECT json_object('slug',i.slug,'name',i.name,'shortName',i.short_name,
        'examCount',coalesce(ec.count,0),'questionCount',coalesce(qc.count,0),
        'years',json((SELECT json_group_array(year ORDER BY year DESC) FROM
           (SELECT DISTINCT e.year FROM exams e WHERE e.institution_id=i.id)))) AS data
      FROM institutions i LEFT JOIN exam_counts ec ON ec.id=i.id
      LEFT JOIN question_counts qc ON qc.id=i.id ORDER BY i.slug",
        &[],
    )
    .await?;
    let subjects = rows(
        db,
        "SELECT json_object('id',s.id,'slug',s.slug,'name',s.name,
      'area',s.area,'parentId',s.parent_id,'questionCount',count(q.id)) AS data
      FROM subjects s LEFT JOIN student_questions q ON q.subject_id=s.id AND q.kind<>'redacao'
      GROUP BY s.id ORDER BY s.area,s.position,s.slug",
        &[],
    )
    .await?;
    let years = rows(
        db,
        "SELECT json_object('year',e.year,'questionCount',count(*),'count',count(*)) AS data
      FROM student_questions q JOIN exams e ON e.id=q.exam_id WHERE q.kind<>'redacao'
      GROUP BY e.year ORDER BY e.year DESC",
        &[],
    )
    .await?;

    Ok(
        json!({"institutions":boards,"areas":areas(db).await?,"subjects":subjects,
      "years":years,"totals":counts(db).await?}),
    )
}
