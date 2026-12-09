use atlas_infrastructure::data::store::{Filter, Store};
use atlas_interface::{params::Params, response::Failure};
use serde_json::Value;

use super::cards::{order, selection};

const QUESTION: &str = "atlas_question";
const QUESTION_COUNT: &str = "
    WITH counts AS MATERIALIZED (
        SELECT exam_id, count(*) n
        FROM atlas_verified_question
        GROUP BY exam_id
    )
    SELECT coalesce(sum(q.n), 0) AS n
    FROM counts q
    JOIN exams e ON e.id = q.exam_id
    JOIN institutions i ON i.id = e.institution_id
";

pub(crate) async fn list(
    db: &Store,
    p: &Params,
    page: (u32, u32),
) -> Result<Value, Failure> {
    projected(db, QUESTION, &selection(p), order(p), page).await
}

pub(crate) async fn projected(
    db: &Store,
    table: &str,
    filter: &Filter,
    order: &str,
    page: (u32, u32),
) -> Result<Value, Failure> {
    let condition = filter.condition();
    let (number, size) = page;
    let offset = (number - 1) * size;
    let count = if table == QUESTION && condition == "_visible" {
        QUESTION_COUNT.into()
    } else {
        format!("SELECT count(*) AS n FROM {table} WHERE {condition}")
    };
    let sql = format!(
        "
            WITH selected AS MATERIALIZED (
                SELECT id AS selectedId
                FROM {table}
                WHERE {condition}
                ORDER BY {order}
                LIMIT {size} OFFSET {offset}
            )
            SELECT q.*
            FROM selected s
            CROSS JOIN {table} q ON q.id = s.selectedId
            ORDER BY {order}
        "
    );

    db.page(&count, &sql, filter, page).await
}
