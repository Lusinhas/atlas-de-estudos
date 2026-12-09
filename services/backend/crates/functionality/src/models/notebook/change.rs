use serde_json::Value;

#[derive(Debug, PartialEq)]
pub(crate) struct Change {
    pub id: String,
    pub collection: String,
    pub base: u64,
    pub payload: Option<Value>,
}
