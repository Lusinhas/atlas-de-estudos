use serde_json::json;

use crate::host::{Fixture, json_body};

use super::{COMPLETE, OPTIONS, assert_invalid, totp};

#[test]
fn malformed_proofs_do_not_consume_the_shared_factor_budget() {
    let (fixture, site) = Fixture::recovery();
    let reset = site.settings.reset.as_ref().unwrap();

    for _ in 0..8 {
        let malformed = site.write(
            "POST",
            COMPLETE,
            &[],
            json!({
                "token": reset.active,
                "password": "another valid password",
                "code": "abcdef"
            }),
        );
        assert_invalid(malformed);
    }

    let done = site.write(
        "POST",
        COMPLETE,
        &[],
        json!({
            "token": reset.active,
            "password": "another valid password",
            "code": totp(&reset.totp_secret)
        }),
    );
    assert_eq!(done.status(), 200);
    assert!(done.headers().get("set-cookie").is_none());
    fixture.finish();
}

#[test]
fn unconfigured_sender_disables_recovery_before_account_or_token_validation() {
    let (fixture, site) = Fixture::recovery_without_sender();
    let reset = site.settings.reset.as_ref().unwrap();
    let user = site.settings.student.as_ref().unwrap();
    let session = site.get("/api/student/session", &[]);
    assert_eq!(json_body(session)["passwordRecoveryAvailable"], false);

    for (path, body) in [
        (
            "/api/student/password/reset/request",
            json!({"email": user.email}),
        ),
        (
            "/api/student/password/reset/request",
            json!({"email": "unknown@example.test"}),
        ),
        ("/api/student/password/reset/request", json!(null)),
        (OPTIONS, json!({"token": reset.active})),
        (COMPLETE, json!({"token": reset.active})),
    ] {
        let response = site.write("POST", path, &[], body);
        assert_eq!(response.status(), 503);
        assert_eq!(json_body(response)["error"]["code"], "RECOVERY_UNAVAILABLE");
    }

    fixture.finish();
}
