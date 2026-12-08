use axum::extract::{Request, State};
use axum::response::Response;
use serde_json::json;
use std::collections::BTreeMap;

use super::{revision, verify};
use crate::accounts::account::authorize;
use crate::editor::archive::format::{Part, Table, sections};
use atlas_infrastructure::data::store::Db;
use atlas_interface::request::query;
use atlas_interface::response::{Failure, Result, reply};

const QUERY_LIMIT: usize = 4096;

#[worker::send]
pub async fn plan(State(env): State<worker::Env>, req: Request) -> Result<Response> {
    let db = Db::open(&env)?;
    authorize(&db, &req, &env).await?;

    let revision = revision(&db).await?;
    let names = query(req.uri(), "types");
    let mut parts = Vec::new();
    let mut totals = BTreeMap::new();

    for table in sections(names.as_deref())? {
        for part in partition(&db, table).await? {
            *totals.entry(table.section()).or_insert(0_u64) += part.count as u64;
            parts.push(part.describe(table, &revision, parts.len() + 1));
        }
    }

    verify(&db, &revision).await?;

    Ok(reply(
        200,
        json!({
            "format": "atlas-package",
            "version": 1,
            "revision": revision,
            "parts": parts,
            "totals": totals
        }),
    ))
}

async fn partition(db: &Db, table: Table) -> Result<Vec<Part>> {
    let media = if table.name == "assets" {
        "bytes AS media, key AS mediaKey"
    } else {
        "NULL AS media, NULL AS mediaKey"
    };
    let sql = format!(
        "SELECT length(CAST({} AS BLOB)) AS size, {media}
         FROM {}
         ORDER BY {}
         LIMIT {QUERY_LIMIT} OFFSET ?",
        table.projection(),
        table.name,
        table.order()
    );
    let mut offset = 0;
    let mut part = Part::new(offset);
    let mut parts = Vec::new();

    loop {
        let rows = db.rows(&sql, &[json!(offset)]).await?;

        for row in &rows {
            let size = row["size"].as_u64().unwrap_or_default();
            let media = row["media"].as_u64();
            let bytes = size + media.unwrap_or_default();

            if bytes > 23 * 1024 * 1024 {
                return Err(Failure::large());
            }

            if part.split_before(bytes as usize) {
                parts.push(part);
                part = Part::new(offset);
            }

            let asset = row["mediaKey"].as_str().zip(media.map(|n| n as usize));
            part.add(size as usize, asset);
            offset += 1;
        }

        if rows.len() < QUERY_LIMIT {
            break;
        }
    }

    if part.count > 0 {
        parts.push(part);
    }

    Ok(parts)
}
