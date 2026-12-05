use std::collections::{HashMap, HashSet};

use serde_json::json;
use worker::{D1Database, Response, Result};

use super::database::Applied;
use super::push::Push;
use crate::features::vault::{
    identity,
    records::{FIELDS, RESPONSE_BYTES, Stored, WEIGHT},
};
use crate::platform::http;

pub(super) async fn classify(
    db: &D1Database,
    batch: &Push,
    time: &str,
    applied: Vec<Applied>,
) -> Result<Response> {
    let keys: HashSet<_> = applied
        .iter()
        .map(|row| (row.collection.as_str(), row.record_id.as_str()))
        .collect();
    let pending: Vec<_> = batch
        .records
        .iter()
        .filter(|row| {
            !keys.contains(&(row.collection.as_str(), row.record_id.as_str()))
        })
        .collect();

    let mut unchanged = Vec::new();
    let mut conflicts = Vec::new();
    if !pending.is_empty() {
        let pairs = json!(
            pending
                .iter()
                .map(|row| (&row.collection, &row.record_id))
                .collect::<Vec<_>>()
        );
        let sql = format!(
            "WITH selected AS MATERIALIZED (
            SELECT * FROM vault_records WHERE vault_id=?1 AND (collection,record_id) IN (
              SELECT value->>0,value->>1 FROM json_each(?2)
            )
          )
          SELECT {FIELDS} FROM selected
          WHERE (SELECT coalesce(sum({WEIGHT}),0) FROM selected)<=?3"
        );
        let mut stored: HashMap<_, _> = db
            .prepare(sql)
            .bind(&[
                batch.vault_id.clone().into(),
                pairs.to_string().into(),
                RESPONSE_BYTES.into(),
            ])?
            .all()
            .await?
            .results::<Stored>()?
            .into_iter()
            .map(|row| {
                (
                    (row.record.collection.clone(), row.record.record_id.clone()),
                    row,
                )
            })
            .collect();

        if stored.len() != pending.len() {
            return http::problem(
                413,
                "PAYLOAD_TOO_LARGE",
                "Divida o lote para conferir todos os conflitos.",
            );
        }
        for row in pending {
            let key = (row.collection.clone(), row.record_id.clone());
            let Some(server) = stored.remove(&key) else {
                return identity::gone();
            };
            if server.record.same_as(row) {
                unchanged.push(json!({"collection": key.0, "recordId": key.1}));
            } else {
                conflicts.push(
                    json!({"collection": key.0, "recordId": key.1, "server": server}),
                );
            }
        }
    }

    Response::from_json(&json!({
        "vaultId": batch.vault_id,"serverTime": time,
        "applied": applied,"unchanged": unchanged,"conflicts": conflicts,
    }))
}
