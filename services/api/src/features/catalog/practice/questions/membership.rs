use serde_json::Value;
use worker::{D1Database, Result};

use super::detail::detail;
use super::projection::{JOINS, exam_summary, summary};
use crate::platform::database::{one, page, text};

pub const EXAM_MEMBERS: &str = "WITH requested AS (
    SELECT child.id,parent.id AS origin,child.metadata FROM exams child
    LEFT JOIN exams parent ON parent.source_key=child.metadata->>'$.relatedExamSourceKey'
      AND parent.id<>child.id AND parent.institution_id=child.institution_id
      AND parent.year=child.year AND parent.phase=child.phase AND parent.kind=child.kind
      AND parent.source_url=child.source_url AND child.source_url IS NOT NULL
      AND json_type(child.metadata,'$.includedNumbers')='array'
    WHERE child.id=?1
  ), member AS (
    SELECT q.id,q.number FROM requested r JOIN student_questions q ON q.exam_id=r.id
    UNION ALL
    SELECT old.id,old.number FROM requested r JOIN student_questions old ON old.exam_id=r.origin
    WHERE NOT EXISTS(SELECT 1 FROM json_each(r.metadata,'$.includedNumbers') p
      WHERE CAST(p.value AS INTEGER)=old.number)
    AND NOT EXISTS(SELECT 1 FROM json_each(r.metadata,'$.missingNumbers') gap
      WHERE CAST(gap.value AS INTEGER)=old.number)
    AND NOT EXISTS(SELECT 1 FROM student_questions local
      WHERE local.exam_id=r.id AND local.number=old.number)
  )";

pub async fn in_exam(
    db: &D1Database,
    id: &str,
    number: u32,
    size: u32,
) -> Result<Value> {
    page(
        db,
        &format!(
            "{EXAM_MEMBERS} SELECT {} AS data FROM {JOINS}
            JOIN member ON q.id=member.id ORDER BY member.number,member.id LIMIT ? OFFSET ?",
            summary()
        ),
        &format!("{EXAM_MEMBERS} SELECT json(count(*)) AS data FROM member"),
        &[text(id)],
        number,
        size,
    )
    .await
}

pub async fn contextual(
    db: &D1Database,
    id: &str,
    exam: Option<&str>,
) -> Result<Option<Value>> {
    let Some(mut question) = detail(db, id).await? else {
        return Ok(None);
    };
    let Some(exam) = exam else {
        return Ok(Some(question));
    };
    let sql = format!(
        "{EXAM_MEMBERS} SELECT json_object('exam',{},'nextQuestionId',
      (SELECT n.id FROM member n WHERE (n.number,n.id)>(m.number,m.id)
       ORDER BY n.number,n.id LIMIT 1)) AS data
      FROM member m CROSS JOIN exams e ON e.id=?1
      JOIN institutions i ON i.id=e.institution_id WHERE m.id=?2",
        exam_summary()
    );

    if let Some(context) = one(db, &sql, &[text(exam), text(id)]).await? {
        question["exam"] = context["exam"].clone();
        question["nextQuestionId"] = context["nextQuestionId"].clone();
    }

    Ok(Some(question))
}
