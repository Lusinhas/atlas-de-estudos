use serde_json::json;

use crate::{
    access,
    contracts::Session,
    host::{Fixture, Site, json_body},
};

pub(super) fn verify(
    site: &Site,
    admin: &Session,
    editor: &Session,
    editor_path: &str,
) {
    let student = site.settings.student.as_ref().unwrap();
    let admin_path = super::account_path(site, &student.admin, admin);
    let auth = super::headers(admin);
    let refuse = site.write("PATCH", &admin_path, &auth, json!({"disabled":true}));
    assert_eq!(refuse.status(), 409);
    assert_eq!(json_body(refuse)["error"]["code"], "LAST_ADMIN");

    let missing = [("cookie", admin.cookies.as_str())];
    let refuse = site.write("PATCH", editor_path, &missing, json!({"role":"student"}));
    assert_eq!(refuse.status(), 403);
    assert_eq!(json_body(refuse)["error"]["code"], "CSRF_INVALID");
    super::patch(site, editor_path, &auth, "student", 200);
    let former = super::headers(editor);
    assert_eq!(site.get("/api/admin/me", &former).status(), 401);
    assert_eq!(site.get("/api/catalog", &former).status(), 401);
    super::patch(site, editor_path, &former, "admin", 401);

    let basic = access::login(site, &student.publisher, false);
    let auth_basic = [("cookie", basic.as_str())];
    assert_eq!(site.get("/api/catalog", &auth_basic).status(), 200);
    assert_eq!(site.get("/api/admin/me", &auth_basic).status(), 403);
    super::patch(site, editor_path, &auth_basic, "admin", 403);
    super::patch(site, editor_path, &auth, "editor", 200);
    let renewed = super::panel(site, &student.publisher, "editor");
    let panel = super::headers(&renewed);
    let logout = site.write("POST", "/api/admin/logout", &panel, json!({}));

    assert_eq!(logout.status(), 200);
    assert_eq!(site.get("/api/catalog", &panel).status(), 401);
    super::patch(site, editor_path, &panel, "admin", 401);
}

#[test]
fn runtime_required_access_preserves_the_last_verified_administrator() {
    let (fixture, site) = Fixture::persisted_open_catalog("1", true);
    let student = site.settings.student.as_ref().unwrap();
    let admin = super::panel(&site, &student.admin, "admin");
    let headers = super::headers(&admin);
    let policy = "/api/admin/student-settings";
    let denied = site.write("PATCH", policy, &headers, json!({"accessRequired":false}));
    assert_eq!(denied.status(), 409);
    assert_eq!(json_body(denied)["error"]["code"], "POLICY_LOCKED");

    let changed =
        site.write("PATCH", policy, &headers, json!({"registrationOpen":false}));
    assert_eq!(changed.status(), 200);
    let body = json_body(changed);
    assert_eq!(body["accessRequired"], false);
    assert_eq!(body["accessRequiredOverride"], true);
    assert_eq!(body["registrationOpen"], false);

    let target = super::account_path(&site, &student.admin, &admin);
    let refused = site.write("PATCH", &target, &headers, json!({"disabled":true}));
    assert_eq!(refused.status(), 409);
    assert_eq!(site.get("/api/admin/me", &headers).status(), 200);
    fixture.finish();
}
