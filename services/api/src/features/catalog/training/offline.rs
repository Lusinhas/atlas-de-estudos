use super::selection::{PROTECTED, REVIEWABLE};
use crate::features::catalog::assessment::ELIGIBLE;
use crate::features::catalog::support::PUBLISHED;
use crate::features::catalog::{lessons, questions};
use crate::platform::database::{rows, text};
use serde_json::{Value, json};
use worker::{D1Database, Result};

async fn packets(db: &D1Database, id: Option<&str>) -> Result<Vec<Value>> {
    let scope = if id.is_some() { " AND l.id=?" } else { "" };
    let sql = format!(
        "WITH configured AS MATERIALIZED (
      SELECT l.id,l.slug,l.title,l.reading_minutes,c.slug AS course,c.position AS coursePosition,
        m.position AS modulePosition,l.position,
        CASE WHEN substr(l.slug,1,length(c.slug)+2)=c.slug||'--'
          THEN substr(l.slug,length(c.slug)+3) ELSE l.slug END AS url,
        s.document->'$.bankExamples' AS picks
      FROM lessons l JOIN lesson_studies s ON s.source_key=l.source_key
      JOIN modules m ON m.id=l.module_id JOIN courses c ON c.id=m.course_id
      WHERE {PUBLISHED} AND json_type(s.document,'$.bankExamplesRevised')='true'
        AND json_array_length(s.document,'$.bankExamples') BETWEEN 5 AND 64 {scope}
    ), {PROTECTED}, chosen AS (
      SELECT configured.id AS lessonId,q.id,min(pick.key) AS slot
      FROM configured CROSS JOIN json_each(configured.picks) pick
      CROSS JOIN student_questions q ON q.source_key=pick.value->>'$.sourceKey'
      JOIN question_solutions sol ON sol.question_id=q.id WHERE {ELIGIBLE} AND {REVIEWABLE}
      GROUP BY configured.id,q.id
    ), ranked AS (
      SELECT *,row_number() OVER(PARTITION BY lessonId ORDER BY slot,id) AS position FROM chosen
    ), packages AS (
      SELECT lessonId,json_group_array(id ORDER BY position) AS ids
      FROM ranked WHERE position<=5 GROUP BY lessonId HAVING count(*)=5
    )
    SELECT json_object('id',l.id,'slug',l.slug,'title',l.title,'readingMinutes',l.reading_minutes,
      'courseSlug',l.course,'urlSlug',l.url,'questionIds',json(p.ids)) AS data
    FROM configured l JOIN packages p ON p.lessonId=l.id
    ORDER BY l.reading_minutes,l.coursePosition,l.modulePosition,l.position,l.id"
    );
    let args: Vec<_> = id.map(text).into_iter().collect();
    rows(db, &sql, &args).await
}

pub async fn offline(db: &D1Database, id: Option<&str>) -> Result<Option<Value>> {
    let mut data = packets(db, id).await?;
    let Some(id) = id else {
        for lesson in &mut data {
            if let Some(lesson) = lesson.as_object_mut() {
                lesson.remove("questionIds");
                lesson.remove("slug");
            }
        }
        return Ok(Some(json!({"items":data})));
    };
    let Some(packet) = data.pop() else {
        return Ok(None);
    };
    let Some(mut lesson) = lessons::detail(db, None, id, false).await? else {
        return Ok(None);
    };
    let ids = packet["questionIds"]
        .as_array()
        .map(Vec::as_slice)
        .unwrap_or(&[]);
    let mut questions_data = Vec::with_capacity(5);
    for key in ids {
        let Some(question) =
            questions::detail(db, key.as_str().unwrap_or_default()).await?
        else {
            return Ok(None);
        };
        questions_data.push(question);
    }
    let current = packets(db, Some(id)).await?;
    if current
        .first()
        .is_none_or(|latest| latest["questionIds"] != packet["questionIds"])
    {
        return Ok(None);
    }
    if let Some(study) = lesson["study"].as_object_mut() {
        study.insert("bankExamples".into(), json!([]));
        study.insert("application".into(), Value::Null);
        if let Some(examples) = study.get_mut("examples").and_then(Value::as_array_mut)
        {
            for example in examples {
                if example.is_object() && !ids.contains(&example["questionId"]) {
                    example["questionId"] = Value::Null;
                }
            }
        }
    }
    Ok(Some(json!({"lesson":lesson,"questions":questions_data})))
}
