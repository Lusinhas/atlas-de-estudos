use crate::features::vault::sync::record::{same, validate};
use serde_json::json;

#[test]
fn sync_retries_compare_the_full_encrypted_body() {
    let record = json!({
        "collection": "note",
        "recordId": "42",
        "deviceId": "phone",
        "version": 2,
        "baseVersion": 1,
        "updatedAt": "2026-06-01T10:00:00Z",
        "iv": "AAAAAAAAAAAAAAAA",
        "ciphertext": "AAAAAAAAAAAAAAAAAAAAAA"
    });

    assert!(validate(&record, "phone").is_ok());
    let mut server = record.clone();

    server["serverUpdatedAt"] = json!("2026-06-01T10:00:01Z");

    assert!(same(&record, &server));
    server["iv"] = json!("alteration");

    assert!(!same(&record, &server));
    assert!(validate(&record, "a different device").is_err());
}

#[test]
fn sync_versions_must_advance_from_the_base() {
    let input = json!({
        "collection": "note",
        "recordId": "42",
        "deviceId": "device",
        "version": 2,
        "baseVersion": 2,
        "updatedAt": "2026-06-01T10:00:00Z",
        "iv": "AAAAAAAAAAAAAAAA",
        "ciphertext": "AAAAAAAAAAAAAAAAAAAAAA"
    });

    assert!(validate(&input, "device").is_err());
}

#[test]
fn a_saved_notebook_cursor_resumes_in_server_order() {
    use crate::features::vault::sync::pull::{cursor, encode};
    use base64::{Engine, engine::general_purpose::URL_SAFE_NO_PAD};
    let wire = URL_SAFE_NO_PAD
        .encode(r#"["2026-04-01T10:00:00Z","lesson:algebra","progress"]"#);
    let row = json!({
        "serverUpdatedAt": "2026-04-01T10:00:00Z",
        "collection": "progress",
        "recordId": "lesson:algebra"
    });

    assert_eq!(encode(&row), wire);
    assert_eq!(cursor(Some(wire)).unwrap()[1], "lesson:algebra");
}
