use serde_json::{Value, json};

use super::super::{
    records::{Change, Locker, PAYLOAD, RECORDS, changes},
    sync::confirm,
};

fn one(record: Value) -> Result<Change, u16> {
    changes(&json!({ "records": [record] }))
        .map(|mut list| list.remove(0))
        .map_err(|failure| failure.0)
}

#[test]
fn a_new_record_starts_from_version_zero_and_keeps_its_payload() {
    let change = one(json!({
        "id": "note:lesson:fracoes",
        "collection": "note",
        "payload": {"text": "Revisar frações", "tags": ["matemática"]}
    }))
    .unwrap();

    assert_eq!(change.base, 0);
    assert_eq!(change.collection, "note");
    assert_eq!(change.payload.unwrap()["tags"][0], "matemática");
}

#[test]
fn a_deletion_discards_the_payload_and_keeps_the_base_version() {
    let change = one(json!({
        "id": "answer:42",
        "collection": "answer",
        "payload": {"choice": "B"},
        "baseVersion": 3,
        "deleted": true
    }))
    .unwrap();

    assert_eq!(change.base, 3);
    assert_eq!(change.payload, None);
}

#[test]
fn records_with_invalid_fields_are_rejected() {
    let payload = json!({"text": "ok"});

    for record in [
        json!({"collection": "note", "payload": payload}),
        json!({"id": "", "collection": "note", "payload": payload}),
        json!({"id": "a\u{7}b", "collection": "note", "payload": payload}),
        json!({"id": "x".repeat(513), "collection": "note", "payload": payload}),
        json!({"id": "a", "collection": "notas pessoais", "payload": payload}),
        json!({"id": "a", "collection": "n".repeat(65), "payload": payload}),
        json!({"id": "a", "collection": "note"}),
        json!({"id": "a", "collection": "note", "payload": null}),
        json!({"id": "a", "collection": "note", "payload": 1, "baseVersion": -1}),
        json!({"id": "a", "collection": "note", "payload": 1, "baseVersion": "2"}),
        json!({"id": "a", "collection": "note", "payload": 1, "deleted": "sim"}),
    ] {
        assert_eq!(one(record.clone()), Err(400), "{record}");
    }
}

#[test]
fn batches_are_limited_in_size_and_need_unique_ids() {
    let record = json!({"id": "a", "collection": "note", "payload": 1});
    let many: Vec<_> = (0..=RECORDS)
        .map(|n| json!({"id": n.to_string(), "collection": "note", "payload": n}))
        .collect();
    let oversized = json!({
        "id": "big",
        "collection": "essay",
        "payload": "x".repeat(PAYLOAD)
    });

    assert!(changes(&json!({ "records": [] })).unwrap().is_empty());
    assert_eq!(changes(&json!({ "records": many })).unwrap_err().0, 400);
    assert_eq!(
        changes(&json!({ "records": [record, record] }))
            .unwrap_err()
            .0,
        400
    );
    assert_eq!(changes(&json!({ "items": [] })).unwrap_err().0, 400);
    assert_eq!(one(oversized), Err(413));
}

#[test]
fn sealed_payloads_open_only_for_the_same_account_and_record() {
    let owner = super::locker("aluno-1");
    let change = one(json!({
        "id": "note:1",
        "collection": "note",
        "payload": {"text": "segredo"}
    }))
    .unwrap();
    let sealed = json!(owner.seal(&change).unwrap().unwrap());

    assert!(!sealed.as_str().unwrap().contains("segredo"));
    assert_eq!(owner.reveal("note:1", &sealed).unwrap()["text"], "segredo");
    assert_eq!(owner.reveal("note:1", &Value::Null).unwrap(), Value::Null);
    assert_eq!(owner.reveal("note:2", &sealed).unwrap_err().0, 503);
    assert_eq!(
        super::locker("aluno-2")
            .reveal("note:1", &sealed)
            .unwrap_err()
            .0,
        503
    );
}

#[test]
fn an_invalid_server_key_makes_the_notebook_unavailable() {
    for key in ["", "abc", &"0".repeat(62), &"z".repeat(64)] {
        let failure = Locker::with_key(key, "aluno").err().unwrap();

        assert_eq!((failure.0, failure.1), (503, "NOTEBOOK_UNAVAILABLE"));
    }
}

#[test]
fn only_the_signed_in_student_may_be_claimed() {
    let refused = |claims: &[&str]| {
        confirm(claims.iter().map(|claim| claim.as_bytes()), "aluno-1")
            .err()
            .map(|failure| (failure.0, failure.1))
    };

    assert_eq!(refused(&[]), None);
    assert_eq!(refused(&["aluno-1"]), None);
    assert_eq!(refused(&["aluno-1", "aluno-1"]), None);

    for claims in [
        &["aluno-2"][..],
        &[""],
        &["ALUNO-1"],
        &["aluno-1", "aluno-2"],
    ] {
        assert_eq!(refused(claims), Some((409, "OWNER_MISMATCH")), "{claims:?}");
    }
}
