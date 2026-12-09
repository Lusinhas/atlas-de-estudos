mod account;
mod email;
mod policy;
mod session;

use serde_json::{Value, json};

use crate::host::{Fixture, Site, json_body};
use crate::roles;
pub(super) use email::verify as email;

pub(super) fn restricted(site: &Site) {
    session::restricted(site);
    let administrator = roles::verify(site);
    let headers = [
        ("cookie", administrator.cookies.as_str()),
        ("x-csrf-token", administrator.csrf.as_str()),
    ];

    account::lifecycle(site, &headers);
    policy::configure(site, &headers);
}

fn credentials(site: &Site, email: &str) -> Value {
    json!({"email":email, "password":site.settings.password})
}

pub(crate) fn login(site: &Site, email: &str, pending: bool) -> String {
    let response =
        site.write("POST", "/api/student/login", &[], credentials(site, email));
    assert_eq!(response.status(), 200);
    let cookie = response.headers()["set-cookie"].to_str().unwrap();
    assert!(cookie.split(';').any(|item| item.trim() == "HttpOnly"));
    let cookie = cookie.split(';').next().unwrap().to_owned();
    let status = json_body(response);

    assert_eq!(status["pendingMfa"], pending);
    assert_eq!(status["authenticated"], !pending);

    cookie
}

#[test]
fn runtime_opening_preserves_stored_settings_and_allows_student_registration() {
    let (fixture, site) = Fixture::registration(false, "1");
    let student = site.settings.student.as_ref().unwrap();
    let administrator = roles::panel(&site, &student.admin, "admin");
    let headers = [
        ("cookie", administrator.cookies.as_str()),
        ("x-csrf-token", administrator.csrf.as_str()),
    ];
    policy::registration_locked(&site, &headers);

    let status = json_body(site.get("/api/student/session", &[]));
    assert_eq!(status["registrationOpen"], true);
    assert_eq!(status["accessRequired"], true);
    assert_eq!(site.get("/api/catalog", &[]).status(), 401);

    let address = "cadastro@example.invalid";
    let created = site.write(
        "POST",
        "/api/student/register",
        &[],
        credentials(&site, address),
    );
    assert_eq!(created.status(), 202);
    let session = login(&site, address, false);
    let status = json_body(site.get("/api/student/session", &[("cookie", &session)]));
    assert_eq!(status["role"], "student");
    fixture.finish();
}

#[test]
fn runtime_registration_closes_a_persisted_open_policy() {
    let (fixture, site) = Fixture::registration(true, "true");
    let session = json_body(site.get("/api/student/session", &[]));
    assert_eq!(session["registrationOpen"], false);

    let response = site.write(
        "POST",
        "/api/student/register",
        &[],
        credentials(&site, "cadastro@example.invalid"),
    );
    assert_eq!(response.status(), 403);
    assert_eq!(json_body(response)["error"]["code"], "REGISTRATION_CLOSED");
    fixture.finish();
}
