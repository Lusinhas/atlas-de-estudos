use serde_json::json;

use crate::{contracts::Session, host::Site};

pub(super) fn verify(site: &Site, editor: &Session, path: &str) {
    let auth = super::headers(editor);
    crate::contracts::edit(site, editor, &[("cookie", &editor.cookies)]);
    assert_eq!(site.get("/api/admin/student-settings", &auth).status(), 403);
    assert_eq!(site.get("/api/admin/students", &auth).status(), 403);
    super::patch(site, path, &auth, "admin", 403);

    let settings = site.write(
        "PATCH",
        "/api/admin/student-settings",
        &auth,
        json!({"registrationOpen":true}),
    );
    assert_eq!(settings.status(), 403);
}
