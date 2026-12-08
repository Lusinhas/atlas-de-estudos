use serde::{Deserialize, Serialize};
use serde_json::json;

use crate::transport::response::{Failure, Result};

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

pub(crate) fn client(raw: Option<&str>) -> Result<Option<String>> {
    let Some(value) = raw else {
        return Ok(None);
    };
    let valid = (1..=64).contains(&value.len())
        && value
            .bytes()
            .all(|c| c.is_ascii_alphanumeric() || matches!(c, b'-' | b'_'));

    if !valid {
        return Err(Failure::input());
    }

    Ok(Some(value.to_owned()))
}

pub(crate) fn changed(notice: &Notice) -> String {
    json!({
        "type": "changed",
        "cursor": notice.cursor,
        "origin": notice.origin
    })
    .to_string()
}

pub(crate) fn delivery(
    peer: Option<&Peer>,
    origin: Option<&str>,
    now: u64,
) -> Delivery {
    match peer {
        Some(peer) if peer.expires <= now => Delivery::End,
        Some(peer) if origin == Some(peer.client.as_str()) => Delivery::Skip,
        Some(_) => Delivery::Send,
        None => Delivery::End,
    }
}

pub(crate) fn answer(peer: Option<&Peer>, text: Option<&str>, now: u64) -> Answer {
    if peer.is_none_or(|peer| peer.expires <= now) {
        return Answer::End;
    }

    match text.map(str::trim) {
        Some(PING | "ping") => Answer::Pong,
        _ => Answer::Ignore,
    }
}

pub(crate) fn revoked(peer: Option<&Peer>, keep: Option<&str>) -> bool {
    peer.is_none_or(|peer| keep != Some(peer.session.as_str()))
}
