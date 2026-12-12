mod email;
mod policy;
mod student;

use serde_json::{Value, json};

use crate::host::{Site, json_body};
use crate::roles;
pub(super) use email::verify as email;

pub(super) fn restricted(site: &Site) {
    student::restricted(site);
    let administrator = roles::verify(site);
    let headers = [
        ("cookie", administrator.cookies.as_str()),
        ("x-csrf-token", administrator.csrf.as_str()),
    ];

    student::lifecycle(site, &headers);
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
