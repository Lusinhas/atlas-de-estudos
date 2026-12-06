use serde_json::{Value, json};

use crate::host::{Site, json_body};

pub(super) fn password_login(
    site: &Site,
    email: &str,
    password: &str,
) -> ureq::http::Response<ureq::Body> {
    site.write(
        "POST",
        "/api/student/login",
        &[],
        json!({"email":email,"password":password}),
    )
}

pub(super) fn pending(response: ureq::http::Response<ureq::Body>) -> String {
    assert_eq!(response.status(), 200);
    let cookie = response.headers()["set-cookie"]
        .to_str()
        .unwrap()
        .split(';')
        .next()
        .unwrap()
        .to_owned();
    let data = json_body(response);

    assert_eq!(data["pendingMfa"], true);
    assert_eq!(data["authenticated"], false);
    assert_eq!(data["methods"], json!(["totp", "passkey"]));
    cookie
}

pub(super) fn reject_password(site: &Site, email: &str, password: &str) {
    assert_eq!(password_login(site, email, password).status(), 401);
}

pub(super) fn view(site: &Site, cookie: &str) -> Value {
    json_body(site.get("/api/student/session", &[("cookie", cookie)]))
}

pub(super) fn revoked(site: &Site, cookie: &str) {
    let state = view(site, cookie);

    assert_eq!(state["authenticated"], false);
    assert_eq!(state["pendingMfa"], false);
}
