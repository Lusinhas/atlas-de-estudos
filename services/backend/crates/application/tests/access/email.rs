use serde_json::json;

use super::policy::verification_locked;
use crate::host::{Fixture, Site, json_body};
use crate::limits::NETWORK;
use crate::roles;

pub(crate) fn verify(site: &Site) {
    let student = site.settings.student.as_ref().unwrap();
    unavailable_sender(site, &student.admin);
    let cookie = format!("atlas_student_session={}", student.session);
    let headers = [("cookie", cookie.as_str())];
    let policy = json_body(site.get("/api/student/session", &headers));
    assert_eq!(policy["emailVerificationRequired"], true);
    assert_eq!(policy["authenticated"], false);
    assert_eq!(site.get("/api/catalog", &headers).status(), 401);

    let data = super::credentials(site, &student.email);
    let blocked = site.write("POST", "/api/student/login", &[], data);
    assert_eq!(blocked.status(), 403);
    assert_eq!(json_body(blocked)["error"]["code"], "EMAIL_UNVERIFIED");

    let endpoint = "/api/student/verify";
    rate_limit(site, endpoint);

    let body = json!({"token":student.verification});
    let confirmed = site.write("POST", endpoint, &[], &body);
    assert_eq!(confirmed.status(), 200);
    assert_eq!(json_body(confirmed), json!({"ok":true}));
    let consumed = site.write("POST", endpoint, &[], &body);
    assert_eq!(consumed.status(), 400);
    assert_eq!(json_body(consumed)["error"]["code"], "VERIFICATION_INVALID");
    let full = super::login(site, &student.email, false);

    assert_eq!(site.get("/api/catalog", &[("cookie", &full)]).status(), 200);
    rotate_password(site, &student.email, &full);
}

fn rate_limit(site: &Site, path: &str) {
    let blocked = [("cf-connecting-ip", "192.0.2.41")];
    let fresh = [("cf-connecting-ip", "192.0.2.42")];
    let body = json!({"token": "z".repeat(64)});

    for _ in 0..NETWORK {
        let response = site.write("POST", path, &blocked, &body);

        assert_eq!(response.status(), 400);
    }

    let limited = site.write("POST", path, &blocked, &body);
    assert_eq!(limited.status(), 429);
    assert_eq!(json_body(limited)["error"]["code"], "RATE_LIMIT");
    assert_eq!(site.write("POST", path, &fresh, &body).status(), 400);
}

fn rotate_password(site: &Site, email: &str, full: &str) {
    let second = super::login(site, email, false);
    let active = [("cookie", full)];
    let revoke = "/api/student/password";
    let replacement = " Chá e leitura à luz da manhã ";
    let invalid = json!({"currentPassword":"incorrect","newPassword":replacement});
    let refused = site.write("POST", revoke, &active, invalid);
    assert_eq!(refused.status(), 401);
    assert_eq!(site.get("/api/catalog", &active).status(), 200);

    let weak = json!({"currentPassword":site.settings.password,"newPassword":email});
    let refused = site.write("POST", revoke, &active, weak);
    assert_eq!(refused.status(), 400);
    assert_eq!(json_body(refused)["error"]["code"], "PASSWORD_POLICY");
    assert_eq!(site.get("/api/catalog", &active).status(), 200);

    let body =
        json!({"currentPassword":site.settings.password,"newPassword":replacement});
    let changed = site.write("POST", revoke, &active, body);
    assert_eq!(changed.status(), 200);
    assert!(
        changed.headers()["set-cookie"]
            .to_str()
            .unwrap()
            .contains("Max-Age=0")
    );
    assert_eq!(site.get("/api/catalog", &active).status(), 401);
    assert_eq!(
        site.get("/api/catalog", &[("cookie", &second)]).status(),
        401
    );

    let login = "/api/student/login";
    let old = super::credentials(site, email);
    assert_eq!(site.write("POST", login, &[], old).status(), 401);
    let updated = json!({"email":email,"password":replacement});
    assert_eq!(site.write("POST", login, &[], updated).status(), 200);
    let trimmed = json!({"email":email,"password":replacement.trim()});
    assert_eq!(site.write("POST", login, &[], trimmed).status(), 401);
}

fn unavailable_sender(site: &Site, admin_email: &str) {
    let administrator = roles::panel(site, admin_email, "admin");
    let headers = [
        ("cookie", administrator.cookies.as_str()),
        ("x-csrf-token", administrator.csrf.as_str()),
    ];
    let email = "convite@example.invalid";
    let account = super::credentials(site, email);

    for (path, auth) in [
        ("/api/student/register", &[][..]),
        ("/api/admin/students", &headers),
    ] {
        let response = site.write("POST", path, auth, &account);
        assert_eq!(response.status(), 503, "{path}");
        assert_eq!(json_body(response)["error"]["code"], "EMAIL_UNAVAILABLE");
    }

    let list = site.get("/api/admin/students?search=convite", &headers);
    assert_eq!(list.status(), 200);
    assert_eq!(json_body(list)["total"], 0);
}

#[test]
fn runtime_opening_preserves_required_email_verification() {
    let (fixture, site) = Fixture::registration(true, "1");
    let student = site.settings.student.as_ref().unwrap();
    unavailable_sender(&site, &student.admin);
    fixture.finish();
}

#[test]
fn runtime_verification_requires_email_with_a_persisted_disabled_policy() {
    let (fixture, site) = Fixture::email("invalid", false);
    let student = site.settings.student.as_ref().unwrap();
    let administrator = roles::panel(&site, &student.admin, "admin");
    let headers = [
        ("cookie", administrator.cookies.as_str()),
        ("x-csrf-token", administrator.csrf.as_str()),
    ];
    verification_locked(&site, &headers, false);

    let blocked = site.write(
        "POST",
        "/api/student/login",
        &[],
        super::credentials(&site, &student.email),
    );
    assert_eq!(blocked.status(), 403);
    assert_eq!(json_body(blocked)["error"]["code"], "EMAIL_UNVERIFIED");
    let token = format!("atlas_student_session={}", student.session);
    let session = json_body(site.get("/api/student/session", &[("cookie", &token)]));
    assert_eq!(session["emailVerificationRequired"], true);
    assert_eq!(session["authenticated"], false);
    unavailable_sender(&site, &student.admin);
    fixture.finish();
}

#[test]
fn runtime_verification_allows_unconfirmed_students_when_disabled() {
    let (fixture, site) = Fixture::email("0", true);
    let student = site.settings.student.as_ref().unwrap();
    let administrator = roles::panel(&site, &student.admin, "admin");
    let headers = [
        ("cookie", administrator.cookies.as_str()),
        ("x-csrf-token", administrator.csrf.as_str()),
    ];
    verification_locked(&site, &headers, true);

    let address = "cadastro-sem-verificacao@example.invalid";
    let created = site.write(
        "POST",
        "/api/student/register",
        &[],
        super::credentials(&site, address),
    );
    assert_eq!(created.status(), 202);
    let resent = site.write(
        "POST",
        "/api/student/resend",
        &[],
        json!({"email": address}),
    );
    assert_eq!(resent.status(), 202);
    let token = super::login(&site, address, false);
    let session = json_body(site.get("/api/student/session", &[("cookie", &token)]));
    assert_eq!(session["emailVerificationRequired"], false);
    assert_eq!(session["authenticated"], true);
    rotate_password(&site, address, &token);
    fixture.finish();
}
