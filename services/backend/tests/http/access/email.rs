use serde_json::json;

use crate::host::{Site, json_body};

pub(crate) fn verify(site: &Site) {
    let student = site.settings.student.as_ref().unwrap();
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
    let body = json!({"token":student.verification});
    let confirmed = site.write("POST", endpoint, &[], &body);
    assert_eq!(confirmed.status(), 200);
    assert_eq!(json_body(confirmed), json!({"ok":true}));
    let consumed = site.write("POST", endpoint, &[], &body);
    assert_eq!(consumed.status(), 400);
    assert_eq!(json_body(consumed)["error"]["code"], "VERIFICATION_INVALID");
    let full = super::login(site, &student.email, false);

    assert_eq!(site.get("/api/catalog", &[("cookie", &full)]).status(), 200);
}
