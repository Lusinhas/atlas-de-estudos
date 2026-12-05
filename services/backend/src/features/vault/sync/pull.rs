use axum::extract::{Request, State};
use axum::response::Response;
use base64::{Engine, engine::general_purpose::URL_SAFE_NO_PAD};
use serde_json::{Value, json};

use super::record::FIELDS;
use crate::platform::http::request::{page, query};
use crate::platform::http::response::{Failure, Result, reply};
use crate::platform::store::Db;

#[worker::send]
pub async fn handle(State(env): State<worker::Env>, req: Request) -> Result<Response> {
    let id = query(req.uri(), "vaultId").ok_or_else(Failure::input)?;
    let db = Db::open(&env)?;
    super::super::device::access(&db, req.headers(), &id).await?;

    let limit = page(req.uri(), "limit", 100, 1000)?.min(100);
    let [time, record, collection] = cursor(query(req.uri(), "cursor"))?;
    let args = [
        json!(id),
        json!(time),
        json!(record),
        json!(collection),
        json!(limit),
    ];
    let sql = format!(
        "WITH candidates AS MATERIALIZED (
        SELECT rowid AS seq,length(ciphertext)+length(iv)+1000 AS size
        FROM vault_records WHERE vault_id=?1 AND
        (server_updated_at,record_id,collection)>(?2,?3,?4)
        ORDER BY server_updated_at,record_id,collection LIMIT (?5+1)
    ), budget AS (
        SELECT seq,sum(size) OVER (ORDER BY server_updated_at,record_id,collection)
        AS total FROM candidates JOIN vault_records ON vault_records.rowid=seq
    ) SELECT {FIELDS},(SELECT count(*) FROM candidates) AS available
        FROM vault_records JOIN budget ON vault_records.rowid=seq WHERE total<=1200000
        ORDER BY server_updated_at,record_id,collection LIMIT ?5"
    );
    let mut rows = db.rows(&sql, &args).await?;
    let available = rows
        .first()
        .and_then(|r| r["available"].as_u64())
        .unwrap_or(0);

    for item in &mut rows {
        item.as_object_mut().unwrap().remove("available");
    }

    let next = rows.last().map(encode);

    Ok(reply(
        200,
        json!({
            "hasMore": available > rows.len() as u64,
            "nextCursor": next,
            "records": rows
        }),
    ))
}

pub(crate) fn encode(row: &Value) -> String {
    URL_SAFE_NO_PAD.encode(
        json!([row["serverUpdatedAt"], row["recordId"], row["collection"]]).to_string(),
    )
}

pub(crate) fn cursor(encoded: Option<String>) -> Result<[String; 3]> {
    let Some(s) = encoded.filter(|s| !s.is_empty()) else {
        return Ok(Default::default());
    };

    if s.len() > 2048 {
        return Err(Failure::input());
    }

    let raw = URL_SAFE_NO_PAD.decode(s).map_err(|_| Failure::input())?;
    serde_json::from_slice(&raw).map_err(|_| Failure::input())
}
