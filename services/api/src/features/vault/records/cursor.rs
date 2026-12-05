use super::model::{Stored, collection, record_id, timestamp};
use base64::{Engine, engine::general_purpose::URL_SAFE_NO_PAD};
use serde::{Deserialize, Serialize};

#[derive(Default, Deserialize, Serialize)]
pub struct Cursor(pub String, pub String, pub String);

impl Cursor {
    pub fn decode(value: &str) -> Option<Self> {
        if value.len() > 600 {
            return None;
        }
        let bytes = URL_SAFE_NO_PAD.decode(value).ok()?;
        let cursor: Self = serde_json::from_slice(&bytes).ok()?;
        (timestamp(&cursor.0) && record_id(&cursor.1) && collection(&cursor.2))
            .then_some(cursor)
    }

    pub fn encode(record: &Stored) -> String {
        let wire = (
            &record.server_updated_at,
            &record.record.record_id,
            &record.record.collection,
        );
        URL_SAFE_NO_PAD.encode(serde_json::to_vec(&wire).unwrap_or_default())
    }
}
