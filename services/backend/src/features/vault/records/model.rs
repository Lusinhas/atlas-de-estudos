use serde::{Deserialize, Serialize};
use worker::js_sys::Date;

use crate::features::vault::identity::device_id;

#[derive(Clone, Deserialize, Serialize, PartialEq, Eq)]
#[serde(rename_all = "camelCase")]
pub struct Record {
    pub collection: String,
    pub record_id: String,
    pub device_id: String,
    pub version: u64,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub base_version: Option<u64>,
    pub updated_at: String,
    pub deleted_at: Option<String>,
    pub iv: String,
    pub ciphertext: String,
}

#[derive(Deserialize, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct Stored {
    #[serde(flatten)]
    pub record: Record,
    pub server_updated_at: String,
}

pub const RESPONSE_BYTES: f64 = 1_500_000.0;
pub const WEIGHT: &str =
    "length(CAST(ciphertext AS BLOB)) + 6*length(CAST(record_id AS BLOB)) + 1024";
pub const FIELDS: &str =
    "collection,record_id AS recordId,device_id AS deviceId,version,
     updated_at AS updatedAt,deleted_at AS deletedAt,iv,ciphertext,server_updated_at AS serverUpdatedAt";

impl Record {
    pub fn same_as(&self, previous: &Self) -> bool {
        self.collection == previous.collection
            && self.record_id == previous.record_id
            && self.device_id == previous.device_id
            && self.version == previous.version
            && self.updated_at == previous.updated_at
            && self.deleted_at == previous.deleted_at
            && self.iv == previous.iv
            && self.ciphertext == previous.ciphertext
    }

    pub fn valid(&self, device: &str) -> bool {
        collection(&self.collection)
            && record_id(&self.record_id)
            && self.device_id == device
            && device_id(device)
            && (1..=9_007_199_254_740_991).contains(&self.version)
            && self.base_version.is_none_or(|base| base <= self.version)
            && timestamp(&self.updated_at)
            && self.deleted_at.as_deref().is_none_or(timestamp)
            && encoded(&self.iv, 64)
            && encoded(&self.ciphertext, 200_000)
    }
}

pub(super) fn collection(value: &str) -> bool {
    matches!(
        value,
        "note" | "answer" | "bookmark" | "progress" | "essay" | "training" | "setting"
    )
}

pub(super) fn record_id(value: &str) -> bool {
    !value.is_empty()
        && value.len() <= 480
        && value.chars().count() <= 120
        && !value.chars().any(char::is_control)
}

pub(super) fn timestamp(value: &str) -> bool {
    let bytes = value.as_bytes();
    (20..=29).contains(&bytes.len())
        && bytes[10] == b'T'
        && value.ends_with('Z')
        && value
            .bytes()
            .all(|b| b.is_ascii_digit() || b"-:TZ.".contains(&b))
        && Date::parse(value).is_finite()
}

fn encoded(value: &str, limit: usize) -> bool {
    !value.is_empty()
        && value.len() <= limit
        && value.bytes().all(|b| {
            b.is_ascii_alphanumeric() || matches!(b, b'_' | b'-' | b'+' | b'/' | b'=')
        })
}
