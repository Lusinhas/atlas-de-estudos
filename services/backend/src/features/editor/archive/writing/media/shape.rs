use super::super::{super::format::Entries, database::Rejected};
use crate::features::media;
use serde_json::{Map, Value};

pub struct Asset<'a> {
    pub key: String,
    pub id: String,
    pub explicit_id: bool,
    pub mime: String,
    pub bytes: &'a [u8],
}

pub(super) fn description<'a>(
    row: &Map<String, Value>,
    entries: &'a Entries,
) -> Result<Asset<'a>, Rejected> {
    let path = row
        .get("path")
        .and_then(Value::as_str)
        .ok_or(Rejected::Invalid)?;
    let suffix = path
        .strip_prefix("media/")
        .or_else(|| path.strip_prefix("midia/"))
        .ok_or(Rejected::Invalid)?;
    let key = row
        .get("key")
        .and_then(Value::as_str)
        .map(str::to_owned)
        .unwrap_or_else(|| {
            if suffix.starts_with("media/") {
                suffix.into()
            } else {
                format!("media/{suffix}")
            }
        });
    if !media::valid_key(&key) || key == "midia" || key.starts_with("midia/") {
        return Err(Rejected::Invalid);
    }

    let explicit_id = row.get("id").and_then(Value::as_str).is_some();
    let id = row
        .get("id")
        .and_then(Value::as_str)
        .map(str::to_owned)
        .unwrap_or_else(|| uuid::Uuid::new_v4().to_string());
    let raw_mime = row
        .get("mime")
        .and_then(Value::as_str)
        .ok_or(Rejected::Invalid)?;
    let mime = media::mime(raw_mime).to_owned();
    let bytes = entries.get(path).ok_or(Rejected::Invalid)?.as_slice();
    let size = row
        .get("bytes")
        .and_then(Value::as_u64)
        .ok_or(Rejected::Invalid)?;
    if bytes.is_empty() || size != bytes.len() as u64 {
        return Err(Rejected::Invalid);
    }

    Ok(Asset {
        key,
        id,
        explicit_id,
        mime,
        bytes,
    })
}
