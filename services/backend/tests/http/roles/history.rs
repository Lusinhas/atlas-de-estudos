use serde_json::{Value, json};

use crate::{
    contracts::{self, Session},
    host::{Site, json_body},
};

const HISTORY: &str = "/api/admin/audit";

pub(super) fn verify_access(site: &Site, admin: &Session, editor: &Session) {
    assert_eq!(site.get(HISTORY, &[]).status(), 401);
    let refused = site.get(HISTORY, &super::headers(editor));
    assert_eq!(refused.status(), 403);
    assert_eq!(json_body(refused)["error"]["code"], "FORBIDDEN");

    let auth = super::headers(admin);
    let legacy = read(site, "?search=legacy&page=1&pageSize=1", &auth);
    assert_eq!(legacy["page"], 1);
    assert_eq!(legacy["pageSize"], 1);
    assert_eq!(legacy["pageCount"], 1);
    assert_eq!(legacy["total"], 1);
    let event = &legacy["items"][0];

    assert_eq!(event["id"], "synthetic-audit-event");
    assert_redacted(event);
    let hidden = read(site, "?search=synthetic-legacy-session-id", &auth);
    assert_eq!(hidden["total"], 0);
    assert_eq!(hidden["items"], json!([]));
}

pub(crate) fn verify_sessions(site: &Site) {
    let departing = contracts::login(site);
    let logout = site.write(
        "POST",
        "/api/admin/logout",
        &super::headers(&departing),
        json!({}),
    );
    assert_eq!(logout.status(), 200);
    assert_eq!(site.get(HISTORY, &super::headers(&departing)).status(), 401);

    let reader = contracts::login(site);
    let auth = super::headers(&reader);
    for action in ["login", "logout"] {
        let events = read(site, &format!("?search={action}&pageSize=1"), &auth);
        assert!(events["total"].as_u64().unwrap() >= 1);
        let event = &events["items"][0];

        assert_eq!(event["action"], action);
        assert_redacted(event);
    }
}

fn read(site: &Site, query: &str, auth: &[(&str, &str)]) -> Value {
    let response = site.get(&format!("{HISTORY}{query}"), auth);
    assert_eq!(response.status(), 200);
    json_body(response)
}

fn assert_redacted(event: &Value) {
    let fields = event.as_object().expect("audit event");
    assert_eq!(fields.len(), 5);
    assert_eq!(event["resourceType"], "session");
    assert_eq!(fields.get("resourceId"), Some(&Value::Null));

    for name in ["id", "action", "createdAt"] {
        assert!(!fields[name].as_str().unwrap().is_empty());
    }
}
