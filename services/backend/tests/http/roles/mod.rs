mod demotion;
mod editing;
mod history;
mod lessons;

use serde_json::json;

pub(super) use history::verify_sessions;

use crate::{
    access,
    contracts::Session,
    host::{Site, json_body},
};

pub(super) fn verify(site: &Site) -> Session {
    let student = site.settings.student.as_ref().unwrap();
    let admin = panel(site, &student.admin, "admin");
    let editor = panel(site, &student.publisher, "editor");

    history::verify_access(site, &admin, &editor);
    let editor_path = account_path(site, &student.publisher, &admin);
    editing::verify(site, &editor, &editor_path);
    lessons::verify(site, &admin, &editor);
    demotion::verify(site, &admin, &editor, &editor_path);

    admin
}

pub(super) fn panel(site: &Site, email: &str, role: &str) -> Session {
    let cookies = access::login(site, email, false);
    let me = site.get("/api/admin/me", &[("cookie", &cookies)]);
    assert_eq!(me.status(), 200);
    let me = json_body(me);
    assert_eq!(me["studentSession"], true);
    assert_eq!(me["admin"]["username"], email);
    assert_eq!(me["admin"]["role"], role);
    let csrf = me["csrfToken"].as_str().expect("session CSRF").to_owned();

    assert!(!csrf.is_empty());
    Session { cookies, csrf }
}

fn headers(session: &Session) -> [(&str, &str); 2] {
    [
        ("cookie", &session.cookies),
        ("x-csrf-token", &session.csrf),
    ]
}

fn account_path(site: &Site, email: &str, admin: &Session) -> String {
    let path = format!("/api/admin/students?search={email}");
    let response = site.get(&path, &headers(admin));
    assert_eq!(response.status(), 200);
    let list = json_body(response);
    assert_eq!(list["total"], 1);
    assert_eq!(list["items"][0]["email"], email);

    format!(
        "/api/admin/students/{}",
        list["items"][0]["id"].as_str().unwrap()
    )
}

fn patch(site: &Site, path: &str, auth: &[(&str, &str)], role: &str, status: u16) {
    let response = site.write("PATCH", path, auth, json!({"role":role}));
    assert_eq!(response.status(), status);
}
