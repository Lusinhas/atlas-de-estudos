use axum::http::{HeaderMap, Method};
use axum::response::Response;
use worker::{
    D1DatabaseSession, Env,
    js_sys::{Object, Reflect},
    wasm_bindgen::{JsCast, JsValue},
};

use super::link::SESSION;
use atlas_interface::services::{Cookie, attach, cookie};

const COOKIE: &str = "atlas_bookmark";
const LIFETIME: u32 = 120;
const SESSIONS: [&str; 2] = ["atlas_student_session", "atlas_admin_session"];

fn constraint<'a>(method: &Method, headers: &'a HeaderMap) -> &'a str {
    if let Some(bookmark) = cookie(headers, COOKIE).filter(|value| valid(value)) {
        return bookmark;
    }

    if writes(method) {
        "first-primary"
    } else {
        "first-unconstrained"
    }
}

fn valid(bookmark: &str) -> bool {
    (1..=128).contains(&bookmark.len())
        && bookmark
            .bytes()
            .all(|byte| byte.is_ascii_hexdigit() || byte == b'-')
}

pub fn writes(method: &Method) -> bool {
    !matches!(*method, Method::GET | Method::HEAD | Method::OPTIONS)
}

pub fn scope(env: &Env, method: &Method, headers: &HeaderMap) -> Env {
    let wanted = constraint(method, headers);
    let session = env
        .d1("DB")
        .and_then(|database| database.with_session(Some(wanted)))
        .ok();
    let Some(session) = session else {
        return env.clone();
    };
    let scoped = Object::create(env.unchecked_ref::<Object>());
    let stored = Reflect::set(&scoped, &JsValue::from_str(SESSION), session.as_ref());

    match stored {
        Ok(true) => scoped.unchecked_into(),
        _ => env.clone(),
    }
}

pub fn remember(
    env: &Env,
    method: &Method,
    headers: &HeaderMap,
    response: &mut Response,
) {
    let signed = SESSIONS
        .iter()
        .any(|name| cookie(headers, name).is_some_and(|value| !value.is_empty()));

    if !signed || !writes(method) || response.status().is_server_error() {
        return;
    }

    let bookmark = Reflect::get(env, &JsValue::from_str(SESSION))
        .ok()
        .filter(|value| !value.is_undefined())
        .and_then(|value| {
            value
                .unchecked_into::<D1DatabaseSession>()
                .get_bookmark()
                .ok()
        })
        .flatten()
        .filter(|bookmark| valid(bookmark));

    if let Some(bookmark) = bookmark {
        let marker = Cookie {
            name: COOKIE,
            value: &bookmark,
            age: Some(LIFETIME),
            site: "Lax",
            script: false,
        };

        let _ = attach(response, headers, marker);
    }
}

#[cfg(all(test, not(target_arch = "wasm32")))]
mod tests {
    use axum::http::{HeaderMap, Method};

    use super::{constraint, valid};

    const BOOKMARK: &str =
        "00000085-0000024c-00004c6d-8e61117bf38d7adb71b934ebbf891683";

    fn headers(cookie: &str) -> HeaderMap {
        let mut headers = HeaderMap::new();

        headers.insert("cookie", cookie.parse().unwrap());
        headers
    }

    #[test]
    fn a_saved_bookmark_anchors_reads_and_writes() {
        let cookie = format!("atlas_student_session=x; atlas_bookmark={BOOKMARK}");

        assert_eq!(constraint(&Method::GET, &headers(&cookie)), BOOKMARK);
        assert_eq!(constraint(&Method::POST, &headers(&cookie)), BOOKMARK);
    }

    #[test]
    fn without_a_valid_bookmark_writes_go_to_the_primary() {
        let forged = headers("atlas_bookmark=../../x; other=1");

        assert_eq!(
            constraint(&Method::GET, &HeaderMap::new()),
            "first-unconstrained"
        );
        assert_eq!(
            constraint(&Method::PATCH, &HeaderMap::new()),
            "first-primary"
        );
        assert_eq!(constraint(&Method::GET, &forged), "first-unconstrained");
        assert_eq!(constraint(&Method::DELETE, &forged), "first-primary");
        assert!(valid(BOOKMARK));
        assert!(!valid(""));
        assert!(!valid(&"a".repeat(129)));
        assert!(!valid("first primary"));
    }
}
