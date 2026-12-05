pub struct Session {
    pub cookies: String,
    pub csrf: String,
}

#[derive(serde::Serialize)]
struct Credentials<'a> {
    username: &'a str,
    password: &'a str,
}

pub fn login(site: &crate::host::Site) -> Session {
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
    let data = crate::host::json_body(response);
    let csrf = data["csrfToken"].as_str().expect("CSRF token").to_owned();

    assert!(!csrf.is_empty());

    Session { cookies, csrf }
}

pub fn rotate(site: &crate::host::Site, session: &Session) {
    let headers = [
        ("cookie", session.cookies.as_str()),
        ("x-csrf-token", session.csrf.as_str()),
    ];
    let path = "/api/admin/password";
    let weak = serde_json::json!({
        "currentPassword": site.settings.password,
        "newPassword": "qwertyuiopasdfghjkl"
    });
    let refused = site.write("POST", path, &headers, weak);
    assert_eq!(refused.status(), 400);
    assert_eq!(
        crate::host::json_body(refused)["error"]["code"],
        "PASSWORD_POLICY"
    );

    let body = serde_json::json!({
        "currentPassword": site.settings.password,
        "newPassword": "Mapa e bússola na biblioteca"
    });

    let response = site.write("POST", path, &headers, body);

    assert_eq!(response.status(), 200);
    let fresh = cookie_header(response.headers());
    let me = "/api/admin/me";
    assert_eq!(site.get(me, &[("cookie", &session.cookies)]).status(), 401);
    assert_eq!(site.get(me, &[("cookie", &fresh)]).status(), 200);
}

fn cookie_header(headers: &ureq::http::HeaderMap) -> String {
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
