use serde_json::json;

use crate::models::notebook::{Answer, Delivery, Notice, PING, Peer};
use atlas_interface::response::{Failure, Result};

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
