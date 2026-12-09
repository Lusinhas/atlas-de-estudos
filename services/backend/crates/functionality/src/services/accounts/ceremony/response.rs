use base64::{Engine, engine::general_purpose::URL_SAFE_NO_PAD};
use serde_json::Value;

use atlas_interface::models::{Failure, Result};
use serde::de::DeserializeOwned;

pub(crate) fn decode(data: &str) -> Result<Vec<u8>> {
    URL_SAFE_NO_PAD.decode(data).map_err(|_| Failure::denied())
}

pub(crate) fn encode(data: &[u8]) -> String {
    URL_SAFE_NO_PAD.encode(data)
}

pub(crate) fn unpack<T: DeserializeOwned>(credential: &Value) -> Result<T> {
    let id = credential["id"].as_str().ok_or_else(Failure::denied)?;
    if id.is_empty() || credential["rawId"] != id || credential["type"] != "public-key"
    {
        return Err(Failure::denied());
    }

    let mut body = credential["response"]
        .as_object()
        .cloned()
        .ok_or_else(Failure::denied)?;
    body.insert("id".into(), Value::String(id.into()));

    serde_json::from_value(Value::Object(body)).map_err(|_| Failure::denied())
}
