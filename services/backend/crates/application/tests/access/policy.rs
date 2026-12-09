use serde_json::json;

use crate::contracts;
use crate::host::{Fixture, Response, Site, json_body};

const PATH: &str = "/api/admin/student-settings";

pub(super) fn configure(site: &Site, editor: &[(&str, &str)]) {
    let path = PATH;
    let current = site.get(path, editor);
    assert_eq!(current.status(), 200);
    let policy = json_body(current);
    assert_eq!(policy["accessRequired"], true);
    assert!(policy.get("accessRequiredOverride").is_none());
    assert!(policy.get("registrationOverride").is_none());
    assert!(policy.get("emailVerificationRequiredOverride").is_none());
    let unavailable = site.write(
        "PATCH",
        path,
        editor,
        json!({"emailVerificationRequired":true}),
    );
    assert_eq!(unavailable.status(), 503);
    assert_eq!(json_body(unavailable)["error"]["code"], "EMAIL_UNAVAILABLE");

    let changed = site.write("PATCH", path, editor, json!({"registrationOpen":true}));
    assert_eq!(changed.status(), 200);
    let policy = json_body(changed);
    assert_eq!(policy["registrationOpen"], true);
    assert_eq!(policy["accessRequired"], true);
    assert_eq!(policy["emailVerificationRequired"], false);

    let email = "inscricao@example.invalid";
    let body = super::credentials(site, email);
    let endpoint = "/api/student/register";
    let weak = json!({"email":email,"password":"senha12345678901!"});
    let refused = site.write("POST", endpoint, &[], weak);
    assert_eq!(refused.status(), 400);
    assert_eq!(json_body(refused)["error"]["code"], "PASSWORD_POLICY");
    let created = site.write("POST", endpoint, &[], body);
    assert_eq!(created.status(), 202);
    assert_eq!(json_body(created), json!({"ok":true}));
    super::login(site, email, false);
    let legacy = json!({"email":"legado@example.invalid","password":"123456789012"});
    assert_eq!(
        site.write("POST", "/api/student/login", &[], legacy)
            .status(),
        200
    );

    let public = site.write("PATCH", path, editor, json!({"accessRequired":false}));
    assert_eq!(public.status(), 200);
    assert_eq!(site.get("/api/catalog", &[]).status(), 200);
    assert_eq!(site.get("/api/openapi.json", &[]).status(), 200);
    assert_eq!(site.get(path, editor).status(), 401);

    let legacy = contracts::login(site);
    let legacy_headers = [
        ("cookie", legacy.cookies.as_str()),
        ("x-csrf-token", legacy.csrf.as_str()),
    ];
    let private = site.write(
        "PATCH",
        path,
        &legacy_headers,
        json!({"accessRequired":true}),
    );
    assert_eq!(private.status(), 200);
    assert_eq!(site.get("/api/catalog", &[]).status(), 401);
    assert_eq!(site.get("/api/openapi.json", &[]).status(), 401);
    assert_eq!(site.get(path, &legacy_headers).status(), 401);
}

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

pub(super) fn verification_locked(site: &Site, headers: &[(&str, &str)], stored: bool) {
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
