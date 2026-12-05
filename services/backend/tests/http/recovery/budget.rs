use serde_json::json;

use crate::host::Fixture;

use super::{COMPLETE, assert_invalid, totp};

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
                "token":reset.active,"password":"another valid password","code":"abcdef"
            }),
        );
        assert_invalid(malformed);
    }

    let done = site.write(
        "POST",
        COMPLETE,
        &[],
        json!({
            "token":reset.active,"password":"another valid password",
            "code":totp(&reset.totp_secret)
        }),
    );
    assert_eq!(done.status(), 200);
    assert!(done.headers().get("set-cookie").is_none());
    fixture.finish();
}
