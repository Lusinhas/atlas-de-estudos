use axum::extract::{Request, State};
use axum::response::Response;
use serde_json::json;
use std::collections::BTreeMap;

use crate::queries::editor::archive::export::{revision, verify};
use crate::services::accounts::access::authorize;
use crate::services::editor::archive::plan::{partition, sections};
use atlas_infrastructure::data::store::Db;
use atlas_interface::request::query;
use atlas_interface::response::{Result, reply};

#[worker::send]
pub(crate) async fn plan(
    State(env): State<worker::Env>,
    req: Request,
) -> Result<Response> {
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
