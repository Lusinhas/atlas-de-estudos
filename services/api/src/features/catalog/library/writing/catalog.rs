use serde_json::Value;
use worker::{D1Database, Result};

use super::projection::Kind;
use crate::features::catalog::support::Query;
use crate::platform::database::{int, page, rows};

pub async fn list(
    db: &D1Database,
    kind: Kind,
    query: &Query,
    n: u32,
    size: u32,
) -> Result<Value> {
    let selected = kind.selection(query);
    let scope = selected.where_sql();
    let source = kind.source();
    page(
        db,
        &format!(
            "SELECT json_object({}) AS data FROM {source}{scope} ORDER BY {} LIMIT ? OFFSET ?",
            kind.fields(false),
            kind.order()
        ),
        &format!("SELECT json(count(*)) AS data FROM {source}{scope}"),
        &selected.args,
        n,
        size,
    )
    .await
}

pub async fn hits(
    db: &D1Database,
    kind: Kind,
    query: &Query,
    limit: u32,
) -> Result<Vec<Value>> {
    let filter = kind.selection(query);
    let mut args = filter.args.clone();
    args.push(int(limit));
    rows(
        db,
        &format!(
            "SELECT json_object({}) AS data FROM {}{} ORDER BY {} LIMIT ?",
            kind.fields(false),
            kind.source(),
            filter.where_sql(),
            kind.order()
        ),
        &args,
    )
    .await
}
