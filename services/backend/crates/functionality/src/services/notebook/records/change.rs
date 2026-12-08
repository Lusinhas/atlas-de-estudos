use std::collections::HashSet;

use serde_json::{Map, Value};

use crate::models::notebook::{Change, PAYLOAD, RECORDS};
use atlas_interface::response::{Failure, Result};

const VERSION: u64 = 9_007_199_254_740_990;

pub(crate) fn changes(body: &Value) -> Result<Vec<Change>> {
    let records = body
        .get("records")
        .and_then(Value::as_array)
        .filter(|records| records.len() <= RECORDS)
        .ok_or_else(Failure::input)?;
    let mut seen = HashSet::new();
    let mut result = Vec::with_capacity(records.len());

    for record in records {
        let change = parse(record.as_object().ok_or_else(Failure::input)?)?;

        if !seen.insert(change.id.clone()) {
            return Err(Failure::input());
        }

        result.push(change);
    }

    Ok(result)
}

fn parse(fields: &Map<String, Value>) -> Result<Change> {
    let id = text(fields.get("id"), 512, |c| !c.is_control())?;
    let collection = text(fields.get("collection"), 64, |c| {
        c.is_ascii_alphanumeric() || matches!(c, '-' | '_' | '.' | ':')
    })?;
    let base = match fields.get("baseVersion") {
        None | Some(Value::Null) => 0,
        Some(value) => value
            .as_u64()
            .filter(|version| *version <= VERSION)
            .ok_or_else(Failure::input)?,
    };

    Ok(Change {
        id,
        collection,
        base,
        payload: payload(fields)?,
    })
}

fn payload(fields: &Map<String, Value>) -> Result<Option<Value>> {
    let deleted = match fields.get("deleted") {
        None | Some(Value::Null) => false,
        Some(value) => value.as_bool().ok_or_else(Failure::input)?,
    };

    if deleted {
        return Ok(None);
    }

    let value = fields
        .get("payload")
        .filter(|value| !value.is_null())
        .ok_or_else(Failure::input)?;

    if value.to_string().len() > PAYLOAD {
        return Err(Failure::large());
    }

    Ok(Some(value.clone()))
}

fn text(
    value: Option<&Value>,
    max: usize,
    allowed: fn(char) -> bool,
) -> Result<String> {
    value
        .and_then(Value::as_str)
        .filter(|text| !text.is_empty() && text.len() <= max)
        .filter(|text| text.chars().all(allowed))
        .map(str::to_owned)
        .ok_or_else(Failure::input)
}

#[cfg(all(test, not(target_arch = "wasm32")))]
pub(crate) mod tests {
    use serde_json::{Value, json};

    use super::changes;
    use crate::models::notebook::{Change, PAYLOAD, RECORDS};

    pub(crate) fn one(record: Value) -> Result<Change, u16> {
        changes(&json!({ "records": [record] }))
            .map(|mut list| list.remove(0))
            .map_err(|failure| failure.0)
    }

    #[test]
    fn a_new_record_starts_from_version_zero_and_keeps_its_payload() {
        let change = one(json!({
            "id": "note:lesson:fracoes",
            "collection": "note",
            "payload": {"text": "Revisar frações", "tags": ["matemática"]}
        }))
        .unwrap();

        assert_eq!(change.base, 0);
        assert_eq!(change.collection, "note");
        assert_eq!(change.payload.unwrap()["tags"][0], "matemática");
    }

    #[test]
    fn a_deletion_discards_the_payload_and_keeps_the_base_version() {
        let change = one(json!({
            "id": "answer:42",
            "collection": "answer",
            "payload": {"choice": "B"},
            "baseVersion": 3,
            "deleted": true
        }))
        .unwrap();

        assert_eq!(change.base, 3);
        assert_eq!(change.payload, None);
    }

    #[test]
    fn records_with_invalid_fields_are_rejected() {
        let payload = json!({"text": "ok"});

        for record in [
            json!({"collection": "note", "payload": payload}),
            json!({"id": "", "collection": "note", "payload": payload}),
            json!({"id": "a\u{7}b", "collection": "note", "payload": payload}),
            json!({"id": "x".repeat(513), "collection": "note", "payload": payload}),
            json!({"id": "a", "collection": "notas pessoais", "payload": payload}),
            json!({"id": "a", "collection": "n".repeat(65), "payload": payload}),
            json!({"id": "a", "collection": "note"}),
            json!({"id": "a", "collection": "note", "payload": null}),
            json!({"id": "a", "collection": "note", "payload": 1, "baseVersion": -1}),
            json!({"id": "a", "collection": "note", "payload": 1, "baseVersion": "2"}),
            json!({"id": "a", "collection": "note", "payload": 1, "deleted": "sim"}),
        ] {
            assert_eq!(one(record.clone()), Err(400), "{record}");
        }
    }

    #[test]
    fn batches_are_limited_in_size_and_need_unique_ids() {
        let record = json!({"id": "a", "collection": "note", "payload": 1});
        let many: Vec<_> = (0..=RECORDS)
            .map(|n| json!({"id": n.to_string(), "collection": "note", "payload": n}))
            .collect();
        let oversized = json!({
            "id": "big",
            "collection": "essay",
            "payload": "x".repeat(PAYLOAD)
        });

        assert!(changes(&json!({ "records": [] })).unwrap().is_empty());
        assert_eq!(changes(&json!({ "records": many })).unwrap_err().0, 400);
        assert_eq!(
            changes(&json!({ "records": [record, record] }))
                .unwrap_err()
                .0,
            400
        );
        assert_eq!(changes(&json!({ "items": [] })).unwrap_err().0, 400);
        assert_eq!(one(oversized), Err(413));
    }
}
