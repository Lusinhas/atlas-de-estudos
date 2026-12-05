use serde_json::{Value, json};
use worker::{D1Database, Result, wasm_bindgen::JsValue};

use super::instrument::{ELIGIBLE, JOINS};
use crate::features::catalog::support::PUBLISHED;
use crate::platform::database::{rows, text};

pub async fn surprise(db: &D1Database, course: &str) -> Result<Value> {
    let args: [JsValue; 1] = [text(course)];
    let sql = format!(
        "SELECT json_object('lessonId',l.id,'slug',l.slug,'title',l.title,
        'urlSlug',CASE WHEN substr(l.slug,1,length(c.slug)+2)=c.slug||'--'
          THEN substr(l.slug,length(c.slug)+3) ELSE l.slug END) AS data
        FROM {JOINS} JOIN modules m ON m.id=l.module_id JOIN courses c ON c.id=m.course_id
        WHERE c.slug=? AND {PUBLISHED} AND json_array_length(s.document,'$.assessment')=3
          AND NOT EXISTS(SELECT 1 FROM json_each(s.document,'$.assessment') item
            WHERE item.value->>'$.sourceKey' IS NOT NULL
            AND NOT EXISTS(SELECT 1 FROM student_questions q
              WHERE q.source_key=item.value->>'$.sourceKey' AND {ELIGIBLE}))
        ORDER BY m.position,l.position,l.id"
    );
    Ok(json!({"items":rows(db,&sql,&args).await?}))
}
