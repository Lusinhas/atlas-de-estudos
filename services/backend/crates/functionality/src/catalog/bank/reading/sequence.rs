use axum::{
    Json,
    extract::{Path, RawQuery, State},
};
use serde_json::{Value, json};
use worker::{Env, send};

use crate::catalog::bank::cards;
use atlas_infrastructure::data::store::Store;
use atlas_interface::{Reply, params::Params, response::Failure};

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

#[send]
pub async fn read(
    State(env): State<Env>,
    Path(id): Path<String>,
    RawQuery(raw): RawQuery,
) -> Reply {
    let db = Store::open(&env)?;
    let p = Params::new(raw.as_deref());
    let size = p.number("pageSize", 18, 100)?;

    let rows = match p.one("examId").filter(|exam| !exam.is_empty()) {
        Some(exam) => db.rows(&format!("{BOOKLET}{AROUND}"), &[exam, &id]).await?,
        None => listed(&db, &p, &id).await?,
    };

    Ok(Json(located(&rows, &id, size)?))
}

async fn listed(db: &Store, p: &Params, id: &str) -> Result<Vec<Value>, Failure> {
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

pub(crate) fn located(rows: &[Value], id: &str, size: u32) -> Result<Value, Failure> {
    let index = rows
        .iter()
        .position(|row| row["id"] == id)
        .ok_or_else(Failure::missing)?;
    let neighbour = |row: Option<&Value>| {
        row.map_or(
            Value::Null,
            |row| json!({ "id": row["id"], "page": page(row, size) }),
        )
    };

    Ok(json!({
        "position": rows[index]["position"],
        "total": rows[index]["total"],
        "pageSize": size,
        "previous": neighbour(index.checked_sub(1).and_then(|at| rows.get(at))),
        "next": neighbour(rows.get(index + 1))
    }))
}

fn page(row: &Value, size: u32) -> u64 {
    let position = row["position"].as_u64().unwrap_or(1).max(1);

    (position - 1) / u64::from(size) + 1
}
