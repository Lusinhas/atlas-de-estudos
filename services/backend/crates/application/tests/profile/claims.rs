use serde_json::{Value, json};

use crate::host::{Response, Site, json_body};

pub(super) fn claim(site: &Site, headers: &[(&str, &str)], username: &str) -> Response {
    site.write(
        "PATCH",
        super::PROFILE,
        headers,
        json!({"username":username}),
    )
}

pub(super) fn current(site: &Site, headers: &[(&str, &str)]) -> Value {
    let result = site.get("/api/student/session", headers);
    assert_eq!(result.status(), 200);
    assert!(
        result.headers()["cache-control"]
            .to_str()
            .unwrap()
            .split(',')
            .any(|directive| directive.trim() == "no-store")
    );
    let state = json_body(result);
    assert_eq!(state["authenticated"], true);
    state
        .get("username")
        .expect("private profile field")
        .clone()
}
