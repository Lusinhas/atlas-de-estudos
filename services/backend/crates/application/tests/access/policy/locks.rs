use serde_json::json;

use super::settings::PATH;
use crate::contracts;
use crate::host::{Fixture, Response, Site, json_body};

pub(super) fn registration_locked(site: &Site, headers: &[(&str, &str)]) {
    let locked = site.write("PATCH", PATH, headers, json!({"registrationOpen":true}));
    assert_locked(locked);
    let updated = site.write("PATCH", PATH, headers, json!({"accessRequired":true}));
    assert_eq!(updated.status(), 200);
    let policy = json_body(updated);
    assert_eq!(policy["registrationOpen"], false);
    assert_eq!(policy["registrationOverride"], true);
}

fn assert_locked(response: Response) {
    assert_eq!(response.status(), 409);
    assert_eq!(json_body(response)["error"]["code"], "POLICY_LOCKED");
}

pub(crate) fn verification_locked(site: &Site, headers: &[(&str, &str)], stored: bool) {
    let locked = site.write(
        "PATCH",
        PATH,
        headers,
        json!({"emailVerificationRequired":!stored}),
    );
    assert_locked(locked);
    let updated = site.write("PATCH", PATH, headers, json!({"registrationOpen":true}));
    assert_eq!(updated.status(), 200);
    let policy = json_body(updated);
    assert_eq!(policy["emailVerificationRequired"], stored);
    assert_eq!(policy["emailVerificationRequiredOverride"], !stored);
}

#[test]
fn runtime_access_opening_preserves_stored_policy_and_legacy_admin_guards() {
    let (fixture, site) = Fixture::access("0");
    let administrator = contracts::login(&site);
    let headers = [
        ("cookie", administrator.cookies.as_str()),
        ("x-csrf-token", administrator.csrf.as_str()),
    ];
    let locked = site.write(
        "PATCH",
        PATH,
        &headers,
        json!({"accessRequired":false,"registrationOpen":true}),
    );
    assert_locked(locked);
    let before = json_body(site.get(PATH, &headers));
    assert_eq!(before["registrationOpen"], false);
    let saved = site.write("PATCH", PATH, &headers, json!({"registrationOpen":true}));

    for response in [saved, site.get(PATH, &headers)] {
        assert_eq!(response.status(), 200);
        let policy = json_body(response);
        assert_eq!(policy["accessRequired"], true);
        assert_eq!(policy["accessRequiredOverride"], false);
        assert_eq!(policy["registrationOpen"], true);
    }

    assert_eq!(site.get("/api/catalog", &[]).status(), 200);
    contracts::rotate(&site, &administrator);
    fixture.finish();
}
