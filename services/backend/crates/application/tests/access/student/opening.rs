use serde_json::json;

use super::session::READS;
use crate::access::login;
use crate::host::{Fixture, json_body};

#[test]
fn runtime_access_opening_makes_only_the_catalog_public() {
    let (fixture, site) = Fixture::access("0");
    let session = json_body(site.get("/api/student/session", &[]));
    assert_eq!(session["accessRequired"], false);
    assert_eq!(session["registrationOpen"], false);

    for path in READS {
        assert_eq!(site.get(path, &[]).status(), 200, "{path}");
    }

    for path in ["/api/admin/me", "/api/notebook/changes"] {
        assert_eq!(site.get(path, &[]).status(), 401, "{path}");
    }

    let path = "/api/student/profile";
    let data = json!({"username":"Estudante_42"});
    assert_eq!(site.write("PATCH", path, &[], &data).status(), 401);
    let student = site.settings.student.as_ref().unwrap();
    let cookie = login(&site, &student.admin, false);
    assert_eq!(
        site.write("PATCH", path, &[("cookie", &cookie)], &data)
            .status(),
        200
    );
    fixture.finish();
}

#[test]
fn runtime_access_can_require_login_when_persisted_access_is_open() {
    let (fixture, site) = Fixture::persisted_open_catalog("false", false);
    let session = json_body(site.get("/api/student/session", &[]));
    assert_eq!(session["accessRequired"], true);
    assert_eq!(site.get("/api/catalog", &[]).status(), 401);
    let legacy =
        json!({"username":site.settings.editor,"password":site.settings.password});
    let refused = site.write("POST", "/api/admin/login", &[], legacy);
    assert_eq!(refused.status(), 403);
    assert_eq!(
        json_body(refused)["error"]["code"],
        "STUDENT_SIGNIN_REQUIRED"
    );
    fixture.finish();
}
