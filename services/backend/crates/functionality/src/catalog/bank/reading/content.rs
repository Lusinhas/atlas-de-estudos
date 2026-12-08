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

pub async fn read(db: &Store, id: &str, exam: Option<&str>) -> Result<Value, Failure> {
    load(db, id, exam, ITEM).await
}

pub(crate) async fn graded(db: &Store, id: &str) -> Result<Value, Failure> {
    let query = format!("{ITEM} JOIN atlas_answer_key k ON k.id=c.id");
    load(db, id, None, &query).await
}

pub async fn read_all(db: &Store, ids: &[&str]) -> Result<Vec<Value>, Failure> {
    if ids.is_empty() {
        return Ok(Vec::new());
    }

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
    let pages = db.many(commands).await?;

    let questions = pages
        .chunks(3)
        .map(|page| assemble(page[0].clone(), page[1].clone(), page[2].clone()))
        .collect::<Result<Vec<_>, _>>()?;
    let assets = crate::library::media::gather(db, &questions).await?;

    Ok(questions.into_iter().zip(assets).map(attach).collect())
}

async fn load(
    db: &Store,
    id: &str,
    exam: Option<&str>,
    query: &str,
) -> Result<Value, Failure> {
    let [rows, choices, solutions] = db
        .batch([
            (query, &[id, exam.unwrap_or("")]),
            (CHOICES, &[id]),
            (SOLUTION, &[id]),
        ])
        .await?;
    let q = assemble(rows, choices, solutions)?;
    let assets = crate::library::media::collect(db, &q).await?;

    Ok(attach((q, assets)))
}

fn assemble(
    rows: Vec<Value>,
    choices: Vec<Value>,
    solutions: Vec<Value>,
) -> Result<Value, Failure> {
    let mut q = rows.into_iter().next().ok_or_else(Failure::missing)?;

    if atlas_infrastructure::data::store::field(&mut q, "visible") != 1 {
        return Err(Failure::pending());
    }

    crate::catalog::bank::exams::apply_variant(&mut q);
    q["choices"] = choices.into();
    q["solution"] = solutions.into_iter().next().unwrap_or_default();
    q["metadata"] = super::super::metadata::question(&q["metadata"]);
    q["hints"] = q["metadata"]["hints"]
        .as_array()
        .cloned()
        .unwrap_or_default()
        .into();

    Ok(q)
}

fn attach((mut q, assets): (Value, Vec<Value>)) -> Value {
    for choice in q["choices"].as_array_mut().unwrap() {
        choice["asset"] = assets
            .iter()
            .find(|a| a["id"] == choice["assetId"])
            .cloned()
            .unwrap_or_default();
    }

    q["assets"] = assets.into();

    q
}
