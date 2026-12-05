use super::selection::{PROTECTED, REVIEWABLE};
use crate::features::catalog::assessment::ELIGIBLE;
use crate::platform::database::{rows, text};
use serde_json::Value;
use serde_json::json;
use worker::{D1Database, Result};

pub async fn reviews(db: &D1Database, id: Option<&str>) -> Result<Value> {
    let scope = if id.is_some() { "WHERE q.id=?" } else { "" };
    let sql=format!("WITH topics AS MATERIALIZED (
      SELECT q.id,coalesce(topic.slug,subject.slug) AS skill,coalesce(topic.name,subject.name) AS label
      FROM questions q
      LEFT JOIN subjects topic ON topic.id=q.topic_id AND topic.slug IN ('fracoes','porcentagem')
      LEFT JOIN subjects subject ON subject.id=q.subject_id AND subject.slug IN ('fracoes','porcentagem')
      {scope}{} coalesce(topic.id,subject.id) IS NOT NULL
    ),{PROTECTED}, ranked AS (
      SELECT t.skill,t.label,q.id,e.year,q.number,i.short_name AS board,
        row_number() OVER (PARTITION BY t.skill ORDER BY e.year DESC,e.id,q.number,q.id) AS position
      FROM topics t CROSS JOIN student_questions q ON q.id=t.id
      JOIN question_solutions sol ON sol.question_id=q.id JOIN exams e ON e.id=q.exam_id
      JOIN institutions i ON i.id=e.institution_id WHERE {ELIGIBLE} AND {REVIEWABLE}
    )
    SELECT json_object('skill',skill,'title',max(label),'questions',
        json_group_array(json_object('id',id,'year',year,'number',number,'board',board) ORDER BY position)) AS data
        FROM ranked WHERE position<=12 GROUP BY skill ORDER BY skill",
        if id.is_some() {" AND"} else {"WHERE"});
    let args: Vec<_> = id.map(text).into_iter().collect();
    Ok(json!({"items":rows(db,&sql,&args).await?}))
}
