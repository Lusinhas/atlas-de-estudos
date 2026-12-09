use serde_json::Value;

use atlas_infrastructure::data::store::Store;
use atlas_interface::{params::Params, response::Failure};

use super::cards;

const AROUND: &str = "
    focus AS (
        SELECT position FROM ordered WHERE id = ? ORDER BY position LIMIT 1
    )
    SELECT o.id, o.position, (SELECT count(*) FROM ordered) AS total
    FROM ordered o, focus f
    WHERE o.position BETWEEN f.position - 1 AND f.position + 1
    ORDER BY o.position";

const BOOKLET: &str = "
    WITH ordered AS MATERIALIZED (
        SELECT q.id, row_number() OVER (ORDER BY m.number, q.id) AS position
        FROM atlas_membership m
        JOIN atlas_question q ON q.id = m.questionId
        WHERE m.examId IN (
            SELECT memberId FROM atlas_booklet_source WHERE examId = ?
        )
            AND q._visible
    ),";

pub(crate) async fn booklet(
    db: &Store,
    exam: &str,
    id: &str,
) -> Result<Vec<Value>, Failure> {
    db.rows(&format!("{BOOKLET}{AROUND}"), &[exam, id]).await
}

pub(crate) async fn listed(
    db: &Store,
    p: &Params,
    id: &str,
) -> Result<Vec<Value>, Failure> {
    let filter = cards::selection(p);
    let sql = format!(
        "WITH ordered AS MATERIALIZED (
            SELECT id, row_number() OVER (ORDER BY {}) AS position
            FROM atlas_question
            WHERE {}
        ),{AROUND}",
        cards::order(p),
        filter.condition()
    );
    let mut args = filter.bindings();

    args.push(id);
    db.rows(&sql, &args).await
}
