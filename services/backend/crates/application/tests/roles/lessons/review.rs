use serde_json::json;

use super::READER;
use super::check::{choice, create, edit, remove};
use crate::contracts::Session;
use crate::host::{Site, json_body};
use crate::roles::headers;

pub(crate) fn verify(site: &Site, admin: &Session, editor: &Session) {
    let auth = headers(editor);
    let lesson = json_body(site.get(READER, &auth));
    let id = lesson["lesson"]["id"].as_str().unwrap().to_owned();
    let path = format!("/api/admin/lessons/{id}");
    let stored = json_body(site.get(&path, &auth));

    assert_eq!(stored["check"]["choices"][0], choice("A", "15 m"));
    assert_eq!(lesson["study"]["check"], stored["check"]);
    refused(site, &path);

    let before = audits(site, admin, &id);
    let saved = edit(site, &auth, &path, &stored);

    remove(site, &auth, &path, &saved);
    assert_eq!(audits(site, admin, &id), before + 2);
    create(site, &auth);
}

fn refused(site: &Site, path: &str) {
    let student = site.settings.student.as_ref().unwrap();
    let cookie = format!("atlas_student_session={}", student.session);
    let visitor: &[(&str, &str)] = &[];
    let enrolled = [("cookie", cookie.as_str())];
    let body = json!({"check": null});

    for (headers, status) in [(visitor, 401), (&enrolled[..], 403)] {
        assert_eq!(site.get(path, headers).status(), status);
        assert_eq!(site.write("PUT", path, headers, &body).status(), status);
    }
}

fn audits(site: &Site, admin: &Session, id: &str) -> u64 {
    let path = format!("/api/admin/audit?search={id}&pageSize=100");
    let page = json_body(site.get(&path, &headers(admin)));

    page["total"].as_u64().unwrap()
}
