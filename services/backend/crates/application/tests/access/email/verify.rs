use serde_json::json;

use super::password::rotate_password;
use super::runtime::unavailable_sender;
use crate::access::{credentials, login};
use crate::host::{Site, json_body};
use crate::limits::NETWORK;

pub(crate) fn verify(site: &Site) {
    let student = site.settings.student.as_ref().unwrap();
    unavailable_sender(site, &student.admin);
    let cookie = format!("atlas_student_session={}", student.session);
    let headers = [("cookie", cookie.as_str())];
    let policy = json_body(site.get("/api/student/session", &headers));
    assert_eq!(policy["emailVerificationRequired"], true);
    assert_eq!(policy["authenticated"], false);
    assert_eq!(site.get("/api/catalog", &headers).status(), 401);

    let data = credentials(site, &student.email);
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
    let full = login(site, &student.email, false);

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
