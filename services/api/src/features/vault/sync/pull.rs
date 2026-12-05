use serde::Deserialize;
use serde_json::json;
use worker::{D1Database, Request, Response, Result};

use crate::features::vault::records::{Cursor, FIELDS, RESPONSE_BYTES, Stored, WEIGHT};
use crate::platform::http::problem;

pub async fn pull(req: &Request, db: &D1Database, id: &str) -> Result<Response> {
    let query = req.url()?;
    let mut limit = 500usize;
    let mut cursor = Cursor::default();

    for (key, value) in query.query_pairs() {
        if key == "limite" {
            let Some(count) = value
                .parse::<usize>()
                .ok()
                .filter(|n| (1..=1000).contains(n))
            else {
                return invalid();
            };
            limit = count;
        } else if key == "cursor" {
            let Some(next) = Cursor::decode(&value) else {
                return invalid();
            };
            cursor = next;
        }
    }

    let limit = limit.min(100);
    let sql = format!("WITH candidates AS MATERIALIZED (
        SELECT * FROM vault_records WHERE vault_id=?1
        AND (server_updated_at,record_id,collection)>(?2,?3,?4)
        AND EXISTS(SELECT 1 FROM vaults WHERE id=?1 AND deleted_at IS NULL)
        ORDER BY server_updated_at,record_id,collection LIMIT ?5
      ), ranked AS (
        SELECT *,sum({WEIGHT}) OVER (ORDER BY server_updated_at,record_id,collection) AS bytes
        FROM candidates
      )
      SELECT {FIELDS},(SELECT count(*) FROM candidates) AS available FROM ranked
      WHERE bytes<=?6 ORDER BY server_updated_at,record_id,collection LIMIT ?7");
    let page = db
        .prepare(sql)
        .bind(&[
            id.into(),
            cursor.0.into(),
            cursor.1.into(),
            cursor.2.into(),
            ((limit + 1) as f64).into(),
            RESPONSE_BYTES.into(),
            (limit as f64).into(),
        ])?
        .all()
        .await?
        .results::<Page>()?;
    let has_more = page.first().is_some_and(|row| row.available > page.len());
    let records = page.into_iter().map(|row| row.record).collect::<Vec<_>>();

    Response::from_json(&json!({
        "vaultId": id, "hasMore": has_more, "nextCursor": records.last().map(Cursor::encode),
        "records": records,
    }))
}

fn invalid() -> Result<Response> {
    problem(400, "INVALID_INPUT", "Dados da sincronização inválidos.")
}

#[derive(Deserialize)]
struct Page {
    available: usize,
    #[serde(flatten)]
    record: Stored,
}
