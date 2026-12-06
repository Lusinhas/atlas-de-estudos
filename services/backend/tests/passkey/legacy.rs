#[path = "credential.rs"]
mod credential;

use serde_json::{Value, json};

use super::{Origin, verify};
use crate::transport::response::Result;

fn login(data: &Value) -> Result<Value> {
    let origin = Origin {
        rp: "atlas.example".into(),
        value: data["origin"].as_str().unwrap().into(),
    };

    verify(
        data["student"].as_str().unwrap(),
        &origin,
        &data["challenge"],
        &data["assertion"],
        &data["stored"],
    )
}

#[test]
fn accepts_an_assertion_with_a_legacy_credential_record() {
    let data = credential::sample();
    let updated = login(&data).unwrap();

    assert_eq!(updated["publicKey"], data["stored"]["publicKey"]);
    assert_eq!(updated["id"], data["stored"]["id"]);
    assert_eq!(updated["transports"], data["stored"]["transports"]);
    assert!(updated["backupEligible"].is_boolean());
    assert!(updated["counter"].as_u64() > data["stored"]["counter"].as_u64());

    let mut replay = data;
    replay["stored"] = updated;
    assert!(login(&replay).is_err());
}

#[test]
fn requires_the_expected_account_origin_challenge_and_signature() {
    let paths = [
        "/student",
        "/origin",
        "/challenge",
        "/assertion/rawId",
        "/assertion/type",
        "/assertion/response/signature",
        "/stored/publicKey",
    ];

    for path in paths {
        let mut data = credential::sample();
        *data.pointer_mut(path).unwrap() = json!("AQID");

        assert!(login(&data).is_err(), "{path}");
    }
}
