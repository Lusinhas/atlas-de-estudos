use std::collections::HashSet;

use serde_json::{Map, Value};

use super::{PAYLOAD, RECORDS};
use crate::transport::response::{Failure, Result};

const VERSION: u64 = 9_007_199_254_740_990;

#[derive(Debug, PartialEq)]
pub(crate) struct Change {
    pub id: String,
    pub collection: String,
    pub base: u64,
    pub payload: Option<Value>,
}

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
