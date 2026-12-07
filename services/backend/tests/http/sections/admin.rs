use serde_json::{Value, json};

use super::{ADMIN, Viewers, change, headers, refused};
use crate::{
    contracts::Session,
    host::{Site, json_body},
};

const KEYS: [&str; 6] = [
    "lessons",
    "questions",
    "exams",
    "simulations",
    "writing",
    "training",
];

const HISTORY: &str = "/api/admin/audit?search=site_sections&pageSize=100";

pub(super) fn refusals(site: &Site, viewers: &Viewers) {
    let body = json!({ "sections": { "questions": false } });
    let student = viewers.student();
    let editor = headers(&viewers.editor);
    let unsigned = [("cookie", viewers.admin.cookies.as_str())];

    refused(site.get(ADMIN, &[]), 401, "UNAUTHORIZED", "visitor");

    for (auth, label) in [(&student[..], "student"), (&editor[..], "editor")] {
        let attempt = site.write("PATCH", ADMIN, auth, &body);

        refused(site.get(ADMIN, auth), 403, "FORBIDDEN", label);
        refused(attempt, 403, "FORBIDDEN", label);
    }

    let forged = site.write("PATCH", ADMIN, &unsigned, &body);

    refused(forged, 403, "CSRF_INVALID", "without CSRF");
    invalid(site, &viewers.admin);
    defaults(site, &viewers.admin);
}

pub(super) fn history(site: &Site, admin: &Session) {
    let auth = headers(admin);
    let before = events(site, &auth);
    let unchanged = change(site, &auth, json!({ "questions": true }));
    let after = events(site, &auth);
    let items = after["items"].as_array().expect("audit items");
    let latest = &items[0];

    assert_eq!(unchanged["sections"][1]["visible"], true);
    assert_eq!(before, after);
    assert_eq!(after["total"], 20);
    assert!(
        items
            .iter()
            .all(|item| item["resourceType"] == "site_sections")
    );
    assert_eq!(latest["action"], "show");
    assert_eq!(latest["resourceId"], "questions");
}

fn invalid(site: &Site, admin: &Session) {
    for body in [
        json!({ "sections": { "home": false } }),
        json!({ "sections": { "questions": "no" } }),
        json!({ "sections": {} }),
        json!({ "questions": false }),
    ] {
        let response = site.write("PATCH", ADMIN, &headers(admin), &body);

        refused(response, 400, "INVALID_INPUT", &body.to_string());
    }
}

fn defaults(site: &Site, admin: &Session) {
    let expected: Vec<_> = KEYS
        .iter()
        .map(|key| json!({ "key": key, "visible": true }))
        .collect();
    let listing = json_body(site.get(ADMIN, &headers(admin)));
    let public = site.get("/api/sections", &[]);

    assert_eq!(listing, json!({ "sections": expected }));
    assert_eq!(public.headers()["cache-control"], "public, max-age=5");
    let visible = json_body(public)["visible"].clone();

    assert!(KEYS.iter().all(|key| visible[key] == true), "{visible}");
}

fn events(site: &Site, auth: &[(&str, &str)]) -> Value {
    let response = site.get(HISTORY, auth);

    assert_eq!(response.status(), 200);
    json_body(response)
}
