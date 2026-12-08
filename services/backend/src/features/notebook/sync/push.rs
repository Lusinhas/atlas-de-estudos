use std::{collections::HashMap, sync::Arc};

use axum::{
    Extension,
    extract::{Request, State},
    response::Response,
};
use serde_json::{Value, json};
use worker::{Context, Env};

use super::{owner, private};
use crate::{
    features::{
        account::access::origin,
        notebook::{
            live,
            records::{BODY, Change, Locker, Store, changes, now},
        },
    },
    platform::store::Db,
    transport::{
        request::{header, json_body},
        response::{Failure, Result, reply},
    },
};

#[worker::send]
pub(super) async fn save(
    State(env): State<Env>,
    context: Option<Extension<Arc<Context>>>,
    req: Request,
) -> Result<Response> {
    origin::require(&req, &env)?;
    json_content(&req)?;
    let db = Db::open(&env)?;
    let student = owner(&db, &req, &env).await?;
    let client = live::client(req.uri())?;
    let changes = changes(&json_body(req, BODY).await?)?;
    let locker = Locker::open(&env, &student.id)?;

    let items = sealed(&locker, &changes)?;
    let rows = Store::new(&db, &student.id).save(&items, now()).await?;
    let (body, cursor) = receipt(&locker, &changes, &rows)?;

    if let Some(cursor) = cursor {
        live::announce(&env, context, &student.id, cursor, client).await;
    }

    Ok(private(reply(200, body)))
}

pub(crate) fn sealed(locker: &Locker, changes: &[Change]) -> Result<Vec<Value>> {
    changes
        .iter()
        .map(|change| {
            let payload = locker.seal(change)?;

            Ok(json!({
                "id": change.id,
                "collection": change.collection,
                "size": payload.as_ref().map_or(0, String::len),
                "payload": payload,
                "base": change.base,
                "deleted": u8::from(change.payload.is_none())
            }))
        })
        .collect()
}

pub(crate) fn receipt(
    locker: &Locker,
    changes: &[Change],
    rows: &[Value],
) -> Result<(Value, Option<u64>)> {
    let stored: HashMap<_, _> = rows
        .iter()
        .filter_map(|row| Some((row["id"].as_str()?, row)))
        .collect();
    let mut applied = Vec::new();
    let mut conflicts = Vec::new();
    let mut cursor = None;

    for change in changes {
        let row = stored.get(change.id.as_str()).ok_or_else(missing)?;
        let version = json!({ "id": change.id, "version": row["version"] });

        if row["written"] == 1 {
            cursor = cursor.max(row["seq"].as_u64());
            applied.push(version);
            continue;
        }

        let entry = locker.entry(row)?;

        if settled(change, &entry) {
            applied.push(version);
        } else {
            conflicts.push(entry);
        }
    }

    Ok((
        json!({ "applied": applied, "conflicts": conflicts }),
        cursor,
    ))
}

fn settled(change: &Change, entry: &Value) -> bool {
    entry["version"].as_u64() == Some(change.base + 1)
        && entry["collection"] == change.collection.as_str()
        && entry["deleted"] == change.payload.is_none()
        && change
            .payload
            .as_ref()
            .is_none_or(|payload| &entry["payload"] == payload)
}

fn json_content(req: &Request) -> Result<()> {
    let kind = header(req.headers(), "content-type").to_ascii_lowercase();

    if kind.split(';').next().map(str::trim) != Some("application/json") {
        return Err(Failure(
            415,
            "UNSUPPORTED_MEDIA_TYPE",
            "Envie os registros em JSON.",
        ));
    }

    Ok(())
}

fn missing() -> Failure {
    Failure(
        500,
        "INTERNAL_ERROR",
        "Não foi possível concluir a operação.",
    )
}
