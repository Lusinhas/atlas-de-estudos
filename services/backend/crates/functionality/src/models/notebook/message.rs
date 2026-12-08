use serde::{Deserialize, Serialize};

pub(crate) const PING: &str = r#"{"type":"ping"}"#;
pub(crate) const PONG: &str = r#"{"type":"pong"}"#;
pub(crate) const PEER: &str = "x-notebook-peer";
pub(crate) const LIMIT: usize = 10;
pub(crate) const ENDED: u16 = 4001;

#[derive(Clone, Debug, Deserialize, PartialEq, Serialize)]
pub(crate) struct Peer {
    pub client: String,
    pub session: String,
    pub expires: u64,
}

#[derive(Debug, Deserialize, PartialEq, Serialize)]
pub(crate) struct Notice {
    pub cursor: String,
    pub origin: Option<String>,
}

#[derive(Debug, PartialEq)]
pub(crate) enum Delivery {
    Send,
    Skip,
    End,
}

#[derive(Debug, PartialEq)]
pub(crate) enum Answer {
    Pong,
    Ignore,
    End,
}
