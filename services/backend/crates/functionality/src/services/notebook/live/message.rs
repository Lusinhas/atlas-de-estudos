use serde_json::json;
use worker::{Response, WebSocket};

use crate::models::notebook::{Answer, Delivery, ENDED, Notice, PING, Peer};
use atlas_interface::models::{Failure, Result};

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

pub(crate) fn end(ws: &WebSocket) -> worker::Result<()> {
    let _ = ws.close(Some(ENDED), Some("session"));

    Ok(())
}

pub(crate) fn busy() -> worker::Result<Response> {
    let body = json!({
        "error": {
            "code": "LIVE_LIMIT",
            "message": "Feche outras abas para receber atualizações em tempo real."
        }
    });

    Ok(Response::from_json(&body)?.with_status(429))
}

#[cfg(all(test, not(target_arch = "wasm32")))]
mod tests {
    use serde_json::{Value, json};

    use super::{answer, changed, client, delivery, revoked};
    use crate::models::notebook::{Answer, Delivery, Notice, PING, PONG, Peer};

    fn peer(client: &str, expires: u64) -> Peer {
        Peer {
            client: client.into(),
            session: "sessao".into(),
            expires,
        }
    }

    #[test]
    fn the_change_signal_carries_only_the_cursor_and_its_origin() {
        let notice = Notice {
            cursor: "42".into(),
            origin: Some("aba-1".into()),
        };
        let message: Value = serde_json::from_str(&changed(&notice)).unwrap();

        assert_eq!(
            message,
            json!({"type": "changed", "cursor": "42", "origin": "aba-1"})
        );

        let anonymous = Notice {
            cursor: "43".into(),
            origin: None,
        };
        let message: Value = serde_json::from_str(&changed(&anonymous)).unwrap();

        assert_eq!(message["origin"], Value::Null);
    }

    #[test]
    fn other_devices_receive_the_signal_and_the_origin_does_not() {
        let now = 1_000;

        assert_eq!(
            delivery(Some(&peer("b", 2_000)), Some("a"), now),
            Delivery::Send
        );
        assert_eq!(
            delivery(Some(&peer("a", 2_000)), Some("a"), now),
            Delivery::Skip
        );
        assert_eq!(delivery(Some(&peer("", 2_000)), None, now), Delivery::Send);
        assert_eq!(
            delivery(Some(&peer("b", 1_000)), Some("a"), now),
            Delivery::End
        );
        assert_eq!(delivery(None, Some("a"), now), Delivery::End);
    }

    #[test]
    fn heartbeats_answer_while_the_session_lasts() {
        let active = peer("a", 5_000);

        assert_eq!(answer(Some(&active), Some(PING), 1_000), Answer::Pong);
        assert_eq!(answer(Some(&active), Some(" ping "), 1_000), Answer::Pong);
        assert_eq!(answer(Some(&active), Some("{}"), 1_000), Answer::Ignore);
        assert_eq!(answer(Some(&active), None, 1_000), Answer::Ignore);
        assert_eq!(answer(Some(&active), Some(PING), 5_000), Answer::End);
        assert_eq!(answer(None, Some(PING), 1_000), Answer::End);
        assert_eq!(PONG, r#"{"type":"pong"}"#);
    }

    #[test]
    fn revoking_sessions_ends_every_socket_except_the_kept_session() {
        let current = peer("a", 5_000);
        let other = Peer {
            session: "outra".into(),
            ..peer("b", 5_000)
        };

        assert!(revoked(Some(&current), None));
        assert!(revoked(Some(&other), Some("sessao")));
        assert!(!revoked(Some(&current), Some("sessao")));
        assert!(revoked(None, Some("sessao")));
    }

    #[test]
    fn client_ids_are_short_opaque_tokens() {
        let uuid = "0b5e4b0e-61a4-4a41-9f2e-7a7f3c2d1e10";

        assert_eq!(client(None).unwrap(), None);
        assert_eq!(client(Some(uuid)).unwrap().as_deref(), Some(uuid));

        for invalid in ["", "aba 1", "aba/1", &"a".repeat(65)] {
            assert_eq!(client(Some(invalid)).unwrap_err().0, 400, "{invalid}");
        }
    }
}
