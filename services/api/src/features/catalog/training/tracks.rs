use crate::features::catalog::support::PUBLISHED;
use crate::features::catalog::support::projection::{INSTITUTION, cover};
use crate::platform::database::{one, rows, text};
use serde_json::{Value, json};
use worker::{D1Database, Result};

const AVAILABLE: &str =
    "((x.lesson_id IS NOT NULL AND l.id IS NOT NULL AND l.published_at IS NOT NULL
    AND julianday(l.published_at)<=julianday('now'))
    OR (x.question_id IS NOT NULL AND q.id IS NOT NULL
      AND json_type(q.metadata,'$.keyDisputed') IS NOT 'true'
      AND json_type(q.metadata,'$.transcription.keyDisputed') IS NOT 'true')
    OR (x.essay_prompt_id IS NOT NULL AND p.id IS NOT NULL)
    OR (x.lesson_id IS NULL AND x.question_id IS NULL AND x.essay_prompt_id IS NULL))";
const ITEMS: &str = "training_items x LEFT JOIN lessons l ON l.id=x.lesson_id
    LEFT JOIN student_questions q ON q.id=x.question_id LEFT JOIN student_essay_prompts p ON p.id=x.essay_prompt_id";

fn summary() -> String {
    format!("json_object('id',t.id,'slug',t.slug,'title',t.title,'description',t.description,
        'area',t.area,'cover',{},'position',t.position,
        'stageCount',(SELECT count(*) FROM training_stages s WHERE s.track_id=t.id),
        'itemCount',(SELECT count(*) FROM {ITEMS}
          WHERE x.stage_id IN (SELECT id FROM training_stages s WHERE s.track_id=t.id) AND {AVAILABLE}))",
        cover("t.cover_asset_id"))
}

pub async fn tracks(db: &D1Database) -> Result<Vec<Value>> {
    rows(
        db,
        &format!(
            "SELECT {} AS data FROM training_tracks t ORDER BY t.position,t.slug,t.id",
            summary()
        ),
        &[],
    )
    .await
}

pub async fn detail(db: &D1Database, slug: &str) -> Result<Option<Value>> {
    let track = one(
        db,
        &format!(
            "SELECT {} AS data FROM training_tracks t WHERE t.slug=? OR t.id=? LIMIT 1",
            summary()
        ),
        &[text(slug), text(slug)],
    )
    .await?;
    let Some(track) = track else {
        return Ok(None);
    };
    let id = track["id"].as_str().unwrap_or_default();
    let mut stages = rows(
        db,
        "SELECT json_object('id',s.id,'slug',s.slug,'title',s.title,
        'description',s.description,'position',s.position) AS data
        FROM training_stages s WHERE s.track_id=? ORDER BY s.position,s.id",
        &[text(id)],
    )
    .await?;
    let collection = rows(
        db,
        &format!(
            "SELECT json_object('stageId',x.stage_id,'id',x.id,'kind',x.kind,
        'position',x.position,'note',x.note,
        'lesson',CASE WHEN {PUBLISHED} THEN json_object('id',l.id,'title',l.title,'slug',l.slug,
           'urlSlug',CASE WHEN substr(l.slug,1,length(c.slug)+2)=c.slug||'--'
               THEN substr(l.slug,length(c.slug)+3) ELSE l.slug END,'courseSlug',c.slug,
           'readingMinutes',l.reading_minutes,'kind',l.kind) END,
        'question',CASE WHEN q.id IS NOT NULL THEN json_object('id',q.id,'number',q.number,
           'kind',q.kind,'title',substr(q.statement_text,1,200),'exam',json_object('id',e.id,
           'title',e.title,'year',e.year,'institution',{INSTITUTION})) END,
        'essay',CASE WHEN p.id IS NOT NULL THEN json_object('id',p.id,'slug',p.slug,
          'title',p.title,'theme',p.theme,'year',p.year) END) AS data
        FROM {ITEMS}
        LEFT JOIN modules m ON m.id=l.module_id LEFT JOIN courses c ON c.id=m.course_id
        LEFT JOIN exams e ON e.id=q.exam_id LEFT JOIN institutions i ON i.id=e.institution_id
        WHERE x.stage_id IN (SELECT id FROM training_stages WHERE track_id=?) AND {AVAILABLE}
        ORDER BY x.position,x.id"
        ),
        &[text(id)],
    )
    .await?;
    let mut by_stage = std::collections::HashMap::<String, Vec<Value>>::new();
    for item in collection {
        if let Some(stage) = item["stageId"].as_str() {
            by_stage.entry(stage.to_owned()).or_default().push(item);
        }
    }
    for stage in &mut stages {
        let id = stage["id"].as_str().unwrap_or_default();
        stage["items"] = json!(by_stage.remove(id).unwrap_or_default());
    }
    Ok(Some(json!({"track":track,"stages":stages})))
}
