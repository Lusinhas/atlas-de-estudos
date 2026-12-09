use serde_json::Value;

use atlas_infrastructure::data::store::Store;
use atlas_interface::response::Failure;

const ITEM: &str = "
    WITH booklet AS (
        SELECT memberId FROM atlas_booklet_source WHERE examId=?2 AND ?2<>''
    ), focus AS MATERIALIZED (
        SELECT m.*,m.examId IN booklet AS selected
        FROM atlas_membership m JOIN questions q ON q.id=m.questionId
        WHERE m.questionId=?1 AND (m.examId=q.exam_id OR m.examId IN booklet)
        ORDER BY m.examId=?2 DESC,selected DESC,m.examId=q.exam_id DESC,m.examId
        LIMIT 1
    ), scope AS MATERIALIZED (
        SELECT examId FROM focus
        UNION SELECT memberId FROM booklet WHERE (SELECT selected FROM focus)
    ), following AS (
        SELECT n.questionId FROM atlas_membership n
        JOIN atlas_question card ON card.id=n.questionId
        WHERE n.examId IN scope
            AND card._visible
            AND (n.number,n.questionId)>(SELECT number,questionId FROM focus)
        ORDER BY n.number,n.questionId LIMIT 1
    )
    SELECT c.*, q.statement AS \"@statement\",q.context AS \"@context\",
        q.metadata AS \"@metadata\",c._visible visible,f.answer,
        f.number variantNumber,f.code variantCode,f.page variantPage,
        e._card AS \"@variantExam\",
        (SELECT questionId FROM following) nextQuestionId
    FROM focus f JOIN questions q ON q.id=f.questionId
    JOIN atlas_question c ON c.id=q.id JOIN atlas_exam e ON e.id=f.examId";

const CHOICES: &str = "SELECT id, letter, content AS \"@content\", asset_id assetId,
    NULL asset,position FROM question_choices
    WHERE question_id=? ORDER BY position,letter";

const SOLUTION: &str = "SELECT id,title,steps AS \"@steps\",why,parts AS \"@parts\",
    source_provider sourceProvider,source_url sourceUrl,source_page sourcePage,
    author,kind FROM question_solutions WHERE question_id=? ORDER BY id LIMIT 1";

pub(crate) fn graded() -> String {
    format!("{ITEM} JOIN atlas_answer_key k ON k.id=c.id")
}

pub(crate) fn item() -> &'static str {
    ITEM
}

pub(crate) async fn single(
    db: &Store,
    id: &str,
    exam: Option<&str>,
    query: &str,
) -> Result<[Vec<Value>; 3], Failure> {
    db.batch([
        (query, &[id, exam.unwrap_or("")]),
        (CHOICES, &[id]),
        (SOLUTION, &[id]),
    ])
    .await
}

pub(crate) async fn several(
    db: &Store,
    ids: &[&str],
) -> Result<Vec<Vec<Value>>, Failure> {
    let bindings: Vec<[&str; 2]> = ids.iter().map(|id| [*id, ""]).collect();
    let commands = bindings
        .iter()
        .flat_map(|args| {
            [
                (ITEM, &args[..]),
                (CHOICES, &args[..1]),
                (SOLUTION, &args[..1]),
            ]
        })
        .collect();

    db.many(commands).await
}
