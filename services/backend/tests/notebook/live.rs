use serde_json::{Value, json};

use super::super::live::message::{
    Answer, Delivery, Notice, PING, PONG, Peer, answer, changed, client, delivery,
};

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
fn client_ids_are_short_opaque_tokens() {
    let uuid = "0b5e4b0e-61a4-4a41-9f2e-7a7f3c2d1e10";

    assert_eq!(client(None).unwrap(), None);
    assert_eq!(client(Some(uuid)).unwrap().as_deref(), Some(uuid));

    for invalid in ["", "aba 1", "aba/1", &"a".repeat(65)] {
        assert_eq!(client(Some(invalid)).unwrap_err().0, 400, "{invalid}");
    }
}

#[test]
fn peers_survive_the_hibernation_attachment() {
    let original = peer("aba-1", 1_765_000_000_000);
    let restored: Peer =
        serde_json::from_value(serde_json::to_value(&original).unwrap()).unwrap();

    assert_eq!(restored, original);
}
