use serde_json::{Value, json};

use crate::site::{ADMIN, PUBLIC, change, headers, identity};
use crate::{
    contracts::Session,
    host::{Site, json_body},
};

const AUDIT: &str = "/api/admin/audit?search=site_identity&pageSize=100";

pub(crate) fn rename(site: &Site, admin: &Session) {
    let before = identity(site);
    let me = json_body(site.get("/api/admin/me", &headers(admin)));
    let body = json!({ "name": "  Escola Horizonte  ", "shortName": "Horizonte" });
    let changed = change(site, admin, body);

    assert_eq!(changed["name"], "Escola Horizonte");
    assert_eq!(changed["shortName"], "Horizonte");
    assert_eq!(changed["icon"], Value::Null);
    assert_eq!(changed["updatedBy"], me["admin"]["id"]);
    assert!(changed["updatedAt"].as_str().unwrap().ends_with('Z'));
    assert_eq!(
        changed["defaults"],
        json!({ "name": "Atlas de Estudos", "shortName": "Atlas" })
    );
    assert_ne!(changed["version"], before["version"]);
    published(site, admin, &changed);

    let repeated = change(site, admin, json!({ "name": "Escola Horizonte" }));
    let stale = format!("\"{}\"", before["version"].as_str().unwrap());

    assert_eq!(repeated, changed);
    assert_eq!(site.get(PUBLIC, &[("if-none-match", &stale)]).status(), 200);
}

pub(crate) fn restore(site: &Site, admin: &Session) {
    let body = json!({
        "name": "Atlas de Estudos",
        "shortName": "Atlas",
        "icon": null
    });
    let restored = change(site, admin, body.clone());
    let repeated = change(site, admin, body);
    let expected = json!({
        "name": "Atlas de Estudos",
        "shortName": "Atlas",
        "icon": null,
        "version": restored["version"]
    });

    assert_eq!(identity(site), expected);
    assert_eq!(repeated, restored);
}

pub(crate) fn history(site: &Site, admin: &Session) {
    let response = site.get(AUDIT, &headers(admin));

    assert_eq!(response.status(), 200);

    let page = json_body(response);
    let items = page["items"].as_array().expect("audit entries");
    let mut entries: Vec<_> = items
        .iter()
        .map(|item| format!("{} {}", item["action"], item["resourceId"]))
        .collect();

    entries.sort();
    assert!(
        items
            .iter()
            .all(|item| item["resourceType"] == "site_identity")
    );
    assert_eq!(
        entries,
        [
            "\"restore\" \"icon\"",
            "\"update\" \"icon\"",
            "\"update\" \"icon\"",
            "\"update\" \"name\"",
            "\"update\" \"name\"",
            "\"update\" \"shortName\"",
            "\"update\" \"shortName\"",
        ]
    );
}

fn published(site: &Site, admin: &Session, changed: &Value) {
    let public = identity(site);
    let read = site.get(ADMIN, &headers(admin));

    assert_eq!(read.headers()["cache-control"], "no-store");
    assert_eq!(json_body(read), *changed);
    assert_eq!(public["name"], "Escola Horizonte");
    assert_eq!(public["version"], changed["version"]);
    assert!(public.get("updatedBy").is_none() && public.get("defaults").is_none());
}
