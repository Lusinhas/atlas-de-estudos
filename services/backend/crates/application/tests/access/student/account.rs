use serde_json::json;

use super::session;
use crate::access::{credentials, login};
use crate::host::{Site, json_body};

pub(crate) fn lifecycle(site: &Site, headers: &[(&str, &str)]) {
    let email = "cadastro@example.invalid";
    let body = credentials(site, email);
    let register = site.write("POST", "/api/student/register", &[], &body);
    assert_eq!(register.status(), 403);
    assert_eq!(json_body(register)["error"]["code"], "REGISTRATION_CLOSED");

    let users = "/api/admin/students";
    let weak = json!({"email":email,"password":email.to_uppercase()});
    let refused = site.write("POST", users, headers, weak);
    assert_eq!(refused.status(), 400);
    assert_eq!(json_body(refused)["error"]["code"], "PASSWORD_POLICY");
    let created = site.write("POST", users, headers, &body);
    assert_eq!(created.status(), 201);
    let person = json_body(created);
    assert_eq!(person["email"], email);
    assert_eq!(person["disabled"], false);
    let list = json_body(site.get("/api/admin/students?search=cadastro", headers));
    assert_eq!(list["total"], 1);
    assert_eq!(list["items"][0], person);

    let cookie = login(site, email, false);
    let student = [("cookie", cookie.as_str())];
    session::check(site, &student, true);
    let path = format!("{users}/{}", person["id"].as_str().unwrap());
    let disabled = site.write("PATCH", &path, headers, json!({"disabled":true}));
    assert_eq!(disabled.status(), 200);
    assert_eq!(json_body(disabled)["disabled"], true);
    session::check(site, &student, false);

    let enabled = site.write("PATCH", &path, headers, json!({"disabled":false}));
    assert_eq!(enabled.status(), 200);
    assert_eq!(site.get("/api/catalog", &student).status(), 401);
    let fresh = login(site, email, false);
    let active = [("cookie", fresh.as_str())];
    let logout = site.write("POST", "/api/student/logout", &active, json!({}));

    assert_eq!(logout.status(), 200);
    assert_eq!(site.get("/api/catalog", &active).status(), 401);
}
