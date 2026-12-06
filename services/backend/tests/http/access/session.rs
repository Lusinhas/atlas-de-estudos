use serde_json::json;

use crate::host::{Fixture, Site, json_body};

const READS: [&str; 5] = [
    "/api/catalog",
    "/api/courses/matematica",
    "/api/lessons/matematica/unidades",
    "/api/assets/medidas/escala.svg",
    "/api/openapi.json",
];

pub(super) fn restricted(site: &Site) {
    assert_eq!(site.get("/api/health", &[]).status(), 200);
    let status = json_body(site.get("/api/student/session", &[]));
    assert_eq!(status["accessRequired"], true);
    assert_eq!(status["registrationOpen"], false);
    assert_eq!(status["authenticated"], false);
    check(site, &[], false);

    let student = site.settings.student.as_ref().unwrap();
    let expired = format!("atlas_student_session={}", student.expired);
    check(site, &[("cookie", &expired)], false);
    let pending = super::login(site, &student.email, true);
    let headers = [("cookie", pending.as_str())];
    let status = json_body(site.get("/api/student/session", &headers));
    assert_eq!(status["pendingMfa"], true);
    assert_eq!(status["authenticated"], false);
    assert!(status["email"].is_null());
    check(site, &headers, false);
}

pub(super) fn check(site: &Site, headers: &[(&str, &str)], eligible: bool) {
    for path in READS {
        let reply = site.get(path, headers);
        let status = if eligible { 200 } else { 401 };
        assert_eq!(reply.status(), status, "{path}");
        let cache = reply.headers()["cache-control"].to_str().unwrap();
        assert!(cache.split(',').any(|d| d.trim() == "no-store"), "{path}");

        if eligible {
            assert!(cache.split(',').any(|d| d.trim() == "private"), "{path}");
            let vary = reply.headers().get_all("vary");
            assert!(
                vary.iter().any(|v| v
                    .to_str()
                    .unwrap()
                    .split(',')
                    .any(|field| field.trim().eq_ignore_ascii_case("cookie"))),
                "{path}"
            );
        } else {
            assert_eq!(json_body(reply)["error"]["code"], "UNAUTHORIZED", "{path}");
        }
    }

    let response = site.write("POST", "/api/assessments/absent", headers, json!({}));
    assert_eq!(response.status(), if eligible { 404 } else { 401 });
}

#[test]
fn runtime_access_opening_makes_only_the_catalog_public() {
    let (fixture, site) = Fixture::access("0");
    let session = json_body(site.get("/api/student/session", &[]));
    assert_eq!(session["accessRequired"], false);
    assert_eq!(session["registrationOpen"], false);

    for path in READS {
        assert_eq!(site.get(path, &[]).status(), 200, "{path}");
    }

    for path in ["/api/admin/me", "/api/vaults/me?vaultId=absent"] {
        assert_eq!(site.get(path, &[]).status(), 401, "{path}");
    }

    let path = "/api/student/profile";
    let data = json!({"username":"Estudante_42"});
    assert_eq!(site.write("PATCH", path, &[], &data).status(), 401);
    let student = site.settings.student.as_ref().unwrap();
    let cookie = super::login(&site, &student.admin, false);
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
