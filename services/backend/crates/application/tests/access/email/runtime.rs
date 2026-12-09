use serde_json::json;

use super::password::rotate_password;
use crate::access::policy::verification_locked;
use crate::access::{credentials, login};
use crate::host::{Fixture, Site, json_body};
use crate::roles;

pub(super) fn unavailable_sender(site: &Site, admin_email: &str) {
    let administrator = roles::panel(site, admin_email, "admin");
    let headers = [
        ("cookie", administrator.cookies.as_str()),
        ("x-csrf-token", administrator.csrf.as_str()),
    ];
    let email = "convite@example.invalid";
    let account = credentials(site, email);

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
        credentials(&site, &student.email),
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
        credentials(&site, address),
    );
    assert_eq!(created.status(), 202);
    let resent = site.write(
        "POST",
        "/api/student/resend",
        &[],
        json!({"email": address}),
    );
    assert_eq!(resent.status(), 202);
    let token = login(&site, address, false);
    let session = json_body(site.get("/api/student/session", &[("cookie", &token)]));
    assert_eq!(session["emailVerificationRequired"], false);
    assert_eq!(session["authenticated"], true);
    rotate_password(&site, address, &token);
    fixture.finish();
}
