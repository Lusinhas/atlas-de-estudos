use serde_json::json;

use crate::access::login;
use crate::host::{Site, json_body};

pub(super) const READS: [&str; 5] = [
    "/api/catalog",
    "/api/courses/matematica",
    "/api/lessons/matematica/unidades",
    "/api/assets/medidas/escala.svg",
    "/api/openapi.json",
];

pub(crate) fn restricted(site: &Site) {
    assert_eq!(site.get("/api/health", &[]).status(), 200);
    let status = json_body(site.get("/api/student/session", &[]));
    assert_eq!(status["accessRequired"], true);
    assert_eq!(status["registrationOpen"], false);
    assert_eq!(status["authenticated"], false);
    check(site, &[], false);

    let student = site.settings.student.as_ref().unwrap();
    let expired = format!("atlas_student_session={}", student.expired);
    check(site, &[("cookie", &expired)], false);
    let pending = login(site, &student.email, true);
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
