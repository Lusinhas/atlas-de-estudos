use axum::{
    extract::{Request, State},
    response::Response,
};
use serde_json::{Value, json};
use worker::Env;

use super::{owner, private};
use crate::{
    features::notebook::records::{Locker, PAGE_BYTES, RECORDS, Store},
    platform::store::Db,
    transport::{
        request::{page, query},
        response::{Failure, Result, reply},
    },
};

#[worker::send]
pub(super) async fn changes(State(env): State<Env>, req: Request) -> Result<Response> {
    let db = Db::open(&env)?;
    let student = owner(&db, &req, &env).await?;
    let limit = page(req.uri(), "limit", RECORDS, RECORDS)?;
    let after = position(query(req.uri(), "cursor"))?;
    let locker = Locker::open(&env, &student.id)?;

    let (rows, purged) = Store::new(&db, &student.id)
        .changes(after, limit + 1)
        .await?;
    current(after, purged)?;

    Ok(private(reply(200, listing(&locker, &rows, limit, after)?)))
}

pub(crate) fn current(after: u64, purged: u64) -> Result<()> {
    if after > 0 && after < purged {
        return Err(Failure(
            409,
            "CURSOR_EXPIRED",
            "Este aparelho ficou muito tempo sem sincronizar. \
            O caderno será recarregado da conta.",
        ));
    }

    Ok(())
}

pub(crate) fn position(cursor: Option<String>) -> Result<u64> {
    let Some(value) = cursor.filter(|value| !value.is_empty()) else {
        return Ok(0);
    };

    value
        .parse::<u64>()
        .ok()
        .filter(|_| value.len() <= 20 && value.bytes().all(|c| c.is_ascii_digit()))
        .ok_or_else(Failure::input)
}

pub(crate) fn listing(
    locker: &Locker,
    rows: &[Value],
    limit: usize,
    after: u64,
) -> Result<Value> {
    let mut records = Vec::new();
    let mut bytes = 0;
    let mut last = None;

    for row in rows.iter().take(limit) {
        let entry = locker.entry(row)?;
        bytes += entry.to_string().len();

        if !records.is_empty() && bytes > PAGE_BYTES {
            break;
        }

        last = row["seq"].as_u64();
        records.push(entry);
    }

    let more = rows.len() > records.len();
    let cursor = last.or((after > 0).then_some(after));

    Ok(json!({
        "records": records,
        "nextCursor": cursor.map(|seq| seq.to_string()),
        "hasMore": more
    }))
}
