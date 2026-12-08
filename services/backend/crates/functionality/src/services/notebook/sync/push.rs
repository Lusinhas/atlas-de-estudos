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

#[cfg(all(test, not(target_arch = "wasm32")))]
pub(crate) mod tests {
    use serde_json::{Value, json};

    use super::{receipt, sealed};
    use crate::models::notebook::Change;
    use crate::services::notebook::records::locker::tests::locker;

    pub(crate) fn change(id: &str, base: u64, payload: Option<Value>) -> Change {
        Change {
            id: id.into(),
            collection: "note".into(),
            base,
            payload,
        }
    }

    pub(crate) fn row(
        id: &str,
        version: u64,
        seq: u64,
        payload: Value,
        written: bool,
    ) -> Value {
        json!({
            "id": id,
            "collection": "note",
            "payload": payload,
            "version": version,
            "seq": seq,
            "deleted": u8::from(payload.is_null()),
            "updatedAt": "2026-12-07T12:00:00.000Z",
            "written": u8::from(written)
        })
    }

    #[test]
    fn written_records_are_applied_and_announce_the_highest_cursor() {
        let locker = locker("aluno");
        let changes = [
            change("a", 0, Some(json!({"text": "um"}))),
            change("b", 4, None),
        ];
        let items = sealed(&locker, &changes).unwrap();

        assert_eq!(items[0]["deleted"], 0);
        assert_eq!(
            items[0]["size"],
            items[0]["payload"].as_str().unwrap().len()
        );
        assert_eq!(items[1]["payload"], Value::Null);
        assert_eq!(items[1]["size"], 0);

        let rows = [
            row("b", 5, 12, Value::Null, true),
            row("a", 1, 11, items[0]["payload"].clone(), true),
        ];
        let (body, cursor) = receipt(&locker, &changes, &rows).unwrap();

        assert_eq!(
            body,
            json!({
                "applied": [{"id": "a", "version": 1}, {"id": "b", "version": 5}],
                "conflicts": []
            })
        );
        assert_eq!(cursor, Some(12));
    }

    #[test]
    fn a_stale_base_version_returns_the_server_copy() {
        let locker = locker("aluno");
        let server = change("a", 2, Some(json!({"text": "servidor"})));
        let stored = sealed(&locker, &[server]).unwrap()[0]["payload"].clone();
        let changes = [change("a", 1, Some(json!({"text": "aparelho"})))];
        let rows = [row("a", 3, 9, stored, false)];

        let (body, cursor) = receipt(&locker, &changes, &rows).unwrap();

        assert_eq!(body["applied"], json!([]));
        assert_eq!(
            body["conflicts"],
            json!([{
                "id": "a",
                "collection": "note",
                "payload": {"text": "servidor"},
                "version": 3,
                "updatedAt": "2026-12-07T12:00:00.000Z",
                "deleted": false
            }])
        );
        assert_eq!(cursor, None);
    }

    #[test]
    fn a_repeated_request_is_confirmed_without_a_conflict() {
        let locker = locker("aluno");
        let changes = [change("a", 1, Some(json!({"text": "mesmo"})))];
        let stored = sealed(&locker, &changes).unwrap()[0]["payload"].clone();
        let rows = [row("a", 2, 7, stored, false)];

        let (body, cursor) = receipt(&locker, &changes, &rows).unwrap();

        assert_eq!(body["applied"], json!([{"id": "a", "version": 2}]));
        assert_eq!(body["conflicts"], json!([]));
        assert_eq!(cursor, None);
    }
}
