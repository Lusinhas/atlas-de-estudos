use serde_json::{Value, json};

use super::routes::{Role, Route};
use crate::{
    contracts::Session,
    host::{Response, Site, json_body},
};

const FOREIGN: &str = "https://elsewhere.example";

pub(crate) fn refused(site: &Site, route: &Route, cookie: &str, expected: (u16, &str)) {
    let response = send(site, route, &[("cookie", cookie)]);
    let expected = (expected.0, expected.1.to_owned());

    assert_eq!(
        outcome(response),
        expected,
        "{} {}",
        route.method,
        route.path
    );
}

pub(crate) fn allowed(site: &Site, route: &Route, session: &Session) {
    let headers = [
        ("cookie", session.cookies.as_str()),
        ("x-csrf-token", session.csrf.as_str()),
    ];
    let status = send(site, route, &headers).status().as_u16();

    assert!(
        status < 500 && status != 401 && status != 403,
        "{} {} answered {status}",
        route.method,
        route.path
    );
}

pub(crate) fn guarded(site: &Site, route: &Route, session: &Session) {
    if route.method == "GET" {
        return;
    }

    let missing = [("cookie", session.cookies.as_str())];
    let foreign = [
        ("cookie", session.cookies.as_str()),
        ("x-csrf-token", session.csrf.as_str()),
        ("origin", FOREIGN),
    ];
    let label = format!("{} {}", route.method, route.path);

    assert_eq!(
        outcome(send(site, route, &missing)),
        (403, "CSRF_INVALID".into()),
        "{label}"
    );
    assert_eq!(
        outcome(send(site, route, &foreign)),
        (403, "ORIGIN_INVALID".into()),
        "{label}"
    );
}

pub(crate) fn session_for<'a>(
    route: &Route,
    editor: &'a Session,
    admin: &'a Session,
) -> &'a Session {
    match route.role {
        Role::Editor => editor,
        Role::Admin => admin,
    }
}

fn send(site: &Site, route: &Route, headers: &[(&str, &str)]) -> Response {
    match route.method {
        "GET" => site.get(&route.path, headers),
        method => site.write(method, &route.path, headers, json!({})),
    }
}

fn outcome(response: Response) -> (u16, String) {
    let status = response.status().as_u16();
    let body: Value = json_body(response);
    let code = body["error"]["code"]
        .as_str()
        .unwrap_or_default()
        .to_owned();

    (status, code)
}
