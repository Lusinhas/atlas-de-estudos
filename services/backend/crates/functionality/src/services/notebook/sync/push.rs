use std::collections::HashMap;

use serde_json::{Value, json};

use crate::models::notebook::Change;
use crate::services::notebook::records::Locker;
use atlas_interface::response::{Failure, Result};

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

fn missing() -> Failure {
    Failure(
        500,
        "INTERNAL_ERROR",
        "Não foi possível concluir a operação.",
    )
}
