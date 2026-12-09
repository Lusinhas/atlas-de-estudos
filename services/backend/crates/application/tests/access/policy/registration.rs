use crate::access::{credentials, login};
use crate::host::{Fixture, json_body};
use crate::roles;

#[test]
fn runtime_opening_preserves_stored_settings_and_allows_student_registration() {
    let (fixture, site) = Fixture::registration(false, "1");
    let student = site.settings.student.as_ref().unwrap();
    let administrator = roles::panel(&site, &student.admin, "admin");
    let headers = [
        ("cookie", administrator.cookies.as_str()),
        ("x-csrf-token", administrator.csrf.as_str()),
    ];
    super::locks::registration_locked(&site, &headers);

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
