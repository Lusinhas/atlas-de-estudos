use crate::features::catalog::support::projection::{EXAM_PHASE, INSTITUTION};

pub(super) const JOINS: &str = "student_questions q JOIN exams e ON e.id=q.exam_id
    JOIN institutions i ON i.id=e.institution_id
    LEFT JOIN subjects subject ON subject.id=q.subject_id
    LEFT JOIN subjects topic ON topic.id=q.topic_id";

const PREVIEW: &str = "substr(coalesce((
    SELECT group_concat(trim(piece.atom), ' ' ORDER BY piece.id)
    FROM json_tree(CASE WHEN json_valid(q.statement) THEN q.statement ELSE 'null' END) piece
    WHERE piece.type='text' AND trim(piece.atom)<>''
      AND json_extract(piece.json,piece.path || '.type') IS NOT 'source'
      AND (piece.key IN ('text','alt','tex') OR piece.path LIKE '%.items'
           OR piece.path LIKE '%.rows[%]' OR piece.path LIKE '%.headers')
),q.statement_text),1,360)";

pub fn exam_summary() -> String {
    format!(
        "json_object('id',e.id,'title',e.title,'year',e.year,'phase',{EXAM_PHASE},
        'booklet',e.booklet,'kind',e.kind,'institution',{INSTITUTION},
        'sourceUrl',e.source_url,'answerUrl',e.answer_url,
        'questionCount',(SELECT count(*) FROM student_questions bank WHERE bank.exam_id=e.id),
        'totalOriginal',nullif(e.question_count,0))"
    )
}

fn exam_identity() -> String {
    format!(
        "json_object('id',e.id,'title',e.title,'year',e.year,'phase',{EXAM_PHASE},
        'booklet',e.booklet,'kind',e.kind,'institution',{INSTITUTION})"
    )
}

pub fn summary() -> String {
    format!(
        "json_object('id',q.id,'number',q.number,'code',q.code,'kind',q.kind,
        'difficulty',q.difficulty,'title',substr(q.statement_text,1,240),
        'sourceUrl',q.source_url,'page',q.page,'createdAt',q.created_at,
        'statementPreview',{PREVIEW},'hasSolution',json(CASE WHEN q.has_solution=1 THEN 'true' ELSE 'false' END),
        'subject',CASE WHEN subject.id IS NOT NULL THEN json_object('id',subject.id,'slug',subject.slug,'name',subject.name,'area',subject.area) END,
        'topic',CASE WHEN topic.id IS NOT NULL THEN json_object('id',topic.id,'slug',topic.slug,'name',topic.name,'area',topic.area) END,
        'exam',{},'institution',{INSTITUTION})",
        exam_identity()
    )
}
