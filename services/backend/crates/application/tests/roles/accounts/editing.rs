use serde_json::json;

use crate::roles::{headers, patch};
use crate::{
    contracts::{self, Session},
    host::{Site, json_body},
};

pub(crate) fn verify(site: &Site, editor: &Session, path: &str) {
    let auth = headers(editor);
    contracts::edit(site, editor, &[("cookie", &editor.cookies)]);
    assert_eq!(site.get("/api/admin/student-settings", &auth).status(), 403);
    assert_eq!(site.get("/api/admin/students", &auth).status(), 403);
    patch(site, path, &auth, "admin", 403);

    let settings = site.write(
        "PATCH",
        "/api/admin/student-settings",
        &auth,
        json!({"registrationOpen":true}),
    );
    assert_eq!(settings.status(), 403);
    categories(site, &auth);
}

fn categories(site: &Site, auth: &[(&str, &str)]) {
    let body = json!({"slug": "editorial", "name": "Editorial"});
    let created = site.write("POST", "/api/admin/areas", auth, body);

    assert_eq!(created.status(), 201);
    let path = format!(
        "/api/admin/areas/{}",
        json_body(created)["id"].as_str().unwrap()
    );

    assert_eq!(site.remove(&path, auth).status(), 200);
}
