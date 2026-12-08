use serde_json::{Value, json};

use super::super::{
    records::{Change, PAGE_BYTES},
    sync::{
        pull::{listing, position},
        push::{receipt, sealed},
    },
};

fn change(id: &str, base: u64, payload: Option<Value>) -> Change {
    Change {
        id: id.into(),
        collection: "note".into(),
        base,
        payload,
    }
}

fn row(id: &str, version: u64, seq: u64, payload: Value, written: bool) -> Value {
    json!({
        "id": id,
        "collection": "note",
        "payload": payload,
        "version": version,
        "seq": seq,
        "deleted": u8::from(payload.is_null()),
        "updatedAt": "2026-12-07T12:00:00.000Z",
        "written": u8::from(written)
    })
}

#[test]
fn written_records_are_applied_and_announce_the_highest_cursor() {
    let locker = super::locker("aluno");
    let changes = [
        change("a", 0, Some(json!({"text": "um"}))),
        change("b", 4, None),
    ];
    let items = sealed(&locker, &changes).unwrap();

    assert_eq!(items[0]["deleted"], 0);
    assert_eq!(
        items[0]["size"],
        items[0]["payload"].as_str().unwrap().len()
    );
    assert_eq!(items[1]["payload"], Value::Null);
    assert_eq!(items[1]["size"], 0);

    let rows = [
        row("b", 5, 12, Value::Null, true),
        row("a", 1, 11, items[0]["payload"].clone(), true),
    ];
    let (body, cursor) = receipt(&locker, &changes, &rows).unwrap();

    assert_eq!(
        body,
        json!({
            "applied": [{"id": "a", "version": 1}, {"id": "b", "version": 5}],
            "conflicts": []
        })
    );
    assert_eq!(cursor, Some(12));
}

#[test]
fn a_stale_base_version_returns_the_server_copy() {
    let locker = super::locker("aluno");
    let server = change("a", 2, Some(json!({"text": "servidor"})));
    let stored = sealed(&locker, &[server]).unwrap()[0]["payload"].clone();
    let changes = [change("a", 1, Some(json!({"text": "aparelho"})))];
    let rows = [row("a", 3, 9, stored, false)];

    let (body, cursor) = receipt(&locker, &changes, &rows).unwrap();

    assert_eq!(body["applied"], json!([]));
    assert_eq!(
        body["conflicts"],
        json!([{
            "id": "a",
            "collection": "note",
            "payload": {"text": "servidor"},
            "version": 3,
            "updatedAt": "2026-12-07T12:00:00.000Z",
            "deleted": false
        }])
    );
    assert_eq!(cursor, None);
}

#[test]
fn a_repeated_request_is_confirmed_without_a_conflict() {
    let locker = super::locker("aluno");
    let changes = [change("a", 1, Some(json!({"text": "mesmo"})))];
    let stored = sealed(&locker, &changes).unwrap()[0]["payload"].clone();
    let rows = [row("a", 2, 7, stored, false)];

    let (body, cursor) = receipt(&locker, &changes, &rows).unwrap();

    assert_eq!(body["applied"], json!([{"id": "a", "version": 2}]));
    assert_eq!(body["conflicts"], json!([]));
    assert_eq!(cursor, None);
}

#[test]
fn pages_follow_the_cursor_and_report_more_records() {
    let locker = super::locker("aluno");
    let payload = |text: &str| {
        let change = change("x", 0, Some(json!({"text": text})));

        sealed(&locker, &[change]).unwrap()[0]["payload"].clone()
    };
    let rows: Vec<_> = (1..=3)
        .map(|seq| row("x", 1, seq, payload("x"), false))
        .collect();

    let page = listing(&locker, &rows, 2, 0).unwrap();

    assert_eq!(page["records"].as_array().unwrap().len(), 2);
    assert_eq!(page["nextCursor"], "2");
    assert_eq!(page["hasMore"], true);
    assert_eq!(page["records"][0]["payload"]["text"], "x");

    let empty = listing(&locker, &[], 100, 7).unwrap();

    assert_eq!(
        empty,
        json!({"records": [], "nextCursor": "7", "hasMore": false})
    );
    assert_eq!(
        listing(&locker, &[], 100, 0).unwrap()["nextCursor"],
        Value::Null
    );
}

#[test]
fn large_pages_stop_at_the_byte_budget() {
    let locker = super::locker("aluno");
    let text = "x".repeat(PAGE_BYTES / 2);
    let stored = sealed(&locker, &[change("x", 0, Some(json!(text)))]).unwrap();
    let rows: Vec<_> = (1..=3)
        .map(|seq| row("x", 1, seq, stored[0]["payload"].clone(), false))
        .collect();

    let page = listing(&locker, &rows, 100, 0).unwrap();

    assert_eq!(page["records"].as_array().unwrap().len(), 1);
    assert_eq!(page["nextCursor"], "1");
    assert_eq!(page["hasMore"], true);
}

#[test]
fn cursors_are_decimal_positions() {
    assert_eq!(position(None).unwrap(), 0);
    assert_eq!(position(Some(String::new())).unwrap(), 0);
    assert_eq!(position(Some("18".into())).unwrap(), 18);

    for invalid in ["-1", "+1", "1.5", "abc", &"9".repeat(21)] {
        assert_eq!(
            position(Some(invalid.into())).unwrap_err().0,
            400,
            "{invalid}"
        );
    }
}
