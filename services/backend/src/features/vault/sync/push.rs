use axum::extract::{Request, State};
use axum::response::Response;
use serde_json::{Value, json};

use super::{record, write};
use crate::features::vault::device::{access, linked};
use crate::platform::http::request::{field, json_body};
use crate::platform::http::response::{Failure, Result, reply};
use crate::platform::store::Db;

#[worker::send]
pub async fn handle(State(env): State<worker::Env>, req: Request) -> Result<Response> {
    let headers = req.headers().clone();
    let data = json_body(req, 1_500_000).await?;
    let id = field(&data, "vaultId", 256)?;
    let device = field(&data, "deviceId", 256)?;
    let records = data["records"]
        .as_array()
        .filter(|a| a.len() <= 500)
        .ok_or_else(Failure::input)?;
    let db = Db::open(&env)?;
    access(&db, &headers, id).await?;
    linked(&db, id, device).await?;

    for r in records {
        record::validate(r, device)?;
    }

    let mut result = json!({
        "applied": [],
        "unchanged": [],
        "conflicts": []
    });
    let mut size = 0usize;

    for chunk in records.chunks(10) {
        let mut stmts = Vec::new();

        for r in chunk {
            stmts.extend(write::statements(&db, id, r)?);
        }

        let response = db.0.batch(stmts).await?;

        for (data, pair) in chunk.iter().zip(response.as_chunks::<2>().0) {
            let server = pair[1].results::<Value>()?.pop().unwrap_or(Value::Null);
            let changed = pair[0].meta()?.and_then(|m| m.changes).unwrap_or(0) > 0;
            let mut item = json!({
                "collection": data["collection"],
                "recordId": data["recordId"],
                "version": data["version"]
            });
            let kind = if changed {
                "applied"
            } else if record::same(data, &server) {
                "unchanged"
            } else {
                item["server"] = server;
                "conflicts"
            };
            size += item.to_string().len();

            if size > 1_500_000 {
                return Err(Failure::large());
            }

            result[kind].as_array_mut().unwrap().push(item);
        }
    }

    linked(&db, id, device).await?;
    db.run(
        "UPDATE vault_devices SET last_seen_at=strftime('%Y-%m-%dT%H:%M:%fZ','now')
        WHERE vault_id=? AND device_id=?",
        &[json!(id), json!(device)],
    )
    .await?;

    Ok(reply(200, result))
}
