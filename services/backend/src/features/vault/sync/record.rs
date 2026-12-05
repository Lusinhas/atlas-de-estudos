use crate::platform::http::request::{field, identifier};
use crate::platform::http::response::{Failure, Result};
use serde_json::Value;

pub const FIELDS: &str = "collection,record_id AS recordId,device_id AS deviceId,
    version,updated_at AS updatedAt,deleted_at AS deletedAt,iv,ciphertext,
    server_updated_at AS serverUpdatedAt";

pub fn validate(r: &Value, device: &str) -> Result<()> {
    identifier(field(r, "collection", 128)?)?;
    identifier(field(r, "recordId", 256)?)?;

    if field(r, "deviceId", 256)? != device {
        return Err(Failure::input());
    }

    let version = r["version"]
        .as_u64()
        .filter(|n| (1..=9007199254740991).contains(n))
        .ok_or_else(Failure::input)?;

    if !r["baseVersion"].is_null()
        && !r["baseVersion"].as_u64().is_some_and(|n| n < version)
    {
        return Err(Failure::input());
    }

    use base64::{Engine, engine::general_purpose::URL_SAFE_NO_PAD};
    let iv = field(r, "iv", 256)?;
    let cipher = field(r, "ciphertext", 200000)?;

    if !URL_SAFE_NO_PAD
        .decode(iv)
        .is_ok_and(|bytes| bytes.len() == 12)
        || !URL_SAFE_NO_PAD
            .decode(cipher)
            .is_ok_and(|bytes| bytes.len() >= 16)
    {
        return Err(Failure::input());
    }

    for key in ["updatedAt", "deletedAt"] {
        if key == "deletedAt" && r[key].is_null() {
            continue;
        }

        let date = field(r, key, 48)?;
        time::OffsetDateTime::parse(
            date,
            &time::format_description::well_known::Rfc3339,
        )
        .map_err(|_| Failure::input())?;
    }

    Ok(())
}

pub fn same(a: &Value, b: &Value) -> bool {
    [
        "collection",
        "recordId",
        "deviceId",
        "version",
        "iv",
        "updatedAt",
        "deletedAt",
        "ciphertext",
    ]
    .iter()
    .all(|key| a[key] == b[key])
}
