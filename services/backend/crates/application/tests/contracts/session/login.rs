use serde::Serialize;
use ureq::http::HeaderMap;

use crate::host::{Site, json_body};

pub struct Session {
    pub cookies: String,
    pub csrf: String,
}

#[derive(Serialize)]
struct Credentials<'a> {
    username: &'a str,
    password: &'a str,
}

pub fn login(site: &Site) -> Session {
    assert_eq!(site.get("/api/admin/me", &[]).status(), 401);
    let valid = Credentials {
        username: &site.settings.editor,
        password: &site.settings.password,
    };
    let modified = format!("{}!", valid.password);
    let invalid = Credentials {
        password: &modified,
        ..valid
    };

    let path = "/api/admin/login";
    let refused = site.write("POST", path, &[], invalid);

    assert_eq!(refused.status(), 401);

    let response = site.write("POST", path, &[], valid);

    assert_eq!(response.status(), 200);
    let cookies = cookie_header(response.headers());
    let data = json_body(response);
    let csrf = data["csrfToken"].as_str().expect("CSRF token").to_owned();

    assert!(!csrf.is_empty());

    Session { cookies, csrf }
}

pub(super) fn cookie_header(headers: &HeaderMap) -> String {
    let fields: Vec<_> = headers
        .get_all("set-cookie")
        .iter()
        .map(|value| value.to_str().expect("valid cookie header"))
        .collect();
    let session = fields
        .iter()
        .find(|value| value.starts_with("atlas_admin_session="))
        .expect("session cookie");

    assert!(
        session
            .split(';')
            .any(|s| s.trim().eq_ignore_ascii_case("HttpOnly"))
    );
    assert!(
        fields
            .iter()
            .any(|value| value.starts_with("atlas_admin_csrf="))
    );

    fields
        .iter()
        .map(|value| value.split(';').next().unwrap())
        .collect::<Vec<_>>()
        .join("; ")
}
