use serde_json::json;

use crate::host::{Site, json_body};

pub(super) fn configure(site: &Site, editor: &[(&str, &str)]) {
    let path = "/api/admin/student-settings";
    let current = site.get(path, editor);
    assert_eq!(current.status(), 200);
    assert_eq!(json_body(current)["accessRequired"], true);
    let unavailable = site.write(
        "PATCH",
        path,
        editor,
        json!({"emailVerificationRequired":true}),
    );
    assert_eq!(unavailable.status(), 503);
    assert_eq!(json_body(unavailable)["error"]["code"], "EMAIL_UNAVAILABLE");

    let changed = site.write("PATCH", path, editor, json!({"registrationOpen":true}));
    assert_eq!(changed.status(), 200);
    let policy = json_body(changed);
    assert_eq!(policy["registrationOpen"], true);
    assert_eq!(policy["accessRequired"], true);
    assert_eq!(policy["emailVerificationRequired"], false);

    let email = "inscricao@example.invalid";
    let body = super::credentials(site, email);
    let endpoint = "/api/student/register";
    let weak = json!({"email":email,"password":"senha12345678901!"});
    let refused = site.write("POST", endpoint, &[], weak);
    assert_eq!(refused.status(), 400);
    assert_eq!(json_body(refused)["error"]["code"], "PASSWORD_POLICY");
    let created = site.write("POST", endpoint, &[], body);
    assert_eq!(created.status(), 202);
    assert_eq!(json_body(created), json!({"ok":true}));
    super::login(site, email, false);
    let legacy = json!({"email":"legado@example.invalid","password":"123456789012"});
    assert_eq!(
        site.write("POST", "/api/student/login", &[], legacy)
            .status(),
        200
    );

    let public = site.write("PATCH", path, editor, json!({"accessRequired":false}));
    assert_eq!(public.status(), 200);
    assert_eq!(site.get("/api/catalog", &[]).status(), 200);
    assert_eq!(site.get("/api/openapi.json", &[]).status(), 200);
    assert_eq!(site.get(path, editor).status(), 401);

    let legacy = crate::contracts::login(site);
    let legacy_headers = [
        ("cookie", legacy.cookies.as_str()),
        ("x-csrf-token", legacy.csrf.as_str()),
    ];
    let private = site.write(
        "PATCH",
        path,
        &legacy_headers,
        json!({"accessRequired":true}),
    );
    assert_eq!(private.status(), 200);
    assert_eq!(site.get("/api/catalog", &[]).status(), 401);
    assert_eq!(site.get("/api/openapi.json", &[]).status(), 401);
    assert_eq!(site.get(path, &legacy_headers).status(), 401);
}
