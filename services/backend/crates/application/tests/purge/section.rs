use serde_json::{Value, json};

use crate::contracts::Session;
use crate::host::{Site, json_body};

const LESSONS: &str = "/api/admin/lessons";

const MODULES: &str = "/api/admin/modules";

pub(crate) fn verify(site: &Site, session: &Session) {
    let auth = [
        ("cookie", session.cookies.as_str()),
        ("x-csrf-token", session.csrf.as_str()),
    ];
    let lessons = total(site, &auth, LESSONS);
    let modules = total(site, &auth, MODULES);

    assert!(lessons > 0);
    assert!(modules > 0);
    refused(site, &auth, lessons);

    assert_eq!(purge(site, &auth), summary(lessons));
    assert_eq!(total(site, &auth, LESSONS), 0);
    assert_eq!(total(site, &auth, MODULES), modules);
    assert_eq!(purge(site, &auth), summary(0));
    assert!(audited(site, &auth) >= 2);
}

fn refused(site: &Site, auth: &[(&str, &str)], lessons: u64) {
    for query in ["", "?confirm=", "?confirm=modules", "?confirm=Lessons"] {
        let path = format!("{LESSONS}{query}");
        let body = json_body(site.write("DELETE", &path, auth, ()));

        assert_eq!(body["error"]["code"], "INVALID_INPUT", "{query}");
    }

    let visitor: &[(&str, &str)] = &[];
    let path = format!("{LESSONS}?confirm=lessons");

    assert_eq!(site.write("DELETE", &path, visitor, ()).status(), 401);
    assert_eq!(total(site, auth, LESSONS), lessons);
}

fn purge(site: &Site, auth: &[(&str, &str)]) -> Value {
    let path = format!("{LESSONS}?confirm=lessons");
    let response = site.write("DELETE", &path, auth, ());

    assert_eq!(response.status(), 200);
    json_body(response)
}

fn summary(deleted: u64) -> Value {
    json!({
        "ok": true,
        "section": "lessons",
        "deleted": deleted
    })
}

fn total(site: &Site, auth: &[(&str, &str)], path: &str) -> u64 {
    let listing = json_body(site.get(path, auth));

    listing["total"].as_u64().unwrap()
}

fn audited(site: &Site, auth: &[(&str, &str)]) -> u64 {
    let page = json_body(site.get("/api/admin/audit?search=purge", auth));

    page["total"].as_u64().unwrap()
}
