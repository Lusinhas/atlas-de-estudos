use serde_json::Value;
use worker::{D1Database, Result};

use crate::features::catalog::support::PUBLISHED;
use crate::platform::database::{rows, value};

pub(super) async fn counts(db: &D1Database) -> Result<Value> {
    value(
        db,
        &format!(
            "SELECT json_object(
        'institutions',(SELECT count(*) FROM institutions),'exams',(SELECT count(*) FROM exams),
        'questions',(SELECT count(*) FROM student_questions WHERE kind<>'redacao'),
        'lessons',(SELECT count(*) FROM lessons l WHERE {PUBLISHED}),
        'essays',(SELECT count(*) FROM student_essay_prompts),
        'trainingTracks',(SELECT count(*) FROM training_tracks)) AS data"
        ),
        &[],
    )
    .await
}

pub(super) async fn areas(db: &D1Database) -> Result<Vec<Value>> {
    rows(
        db,
        "SELECT json_object('area',s.area,'subjectCount',count(DISTINCT s.id),
      'questionCount',count(q.id)) AS data FROM subjects s
      LEFT JOIN student_questions q ON q.subject_id=s.id AND q.kind<>'redacao'
      GROUP BY s.area ORDER BY s.area",
        &[],
    )
    .await
}
