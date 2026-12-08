use axum::http::{HeaderMap, Method};
use axum::response::Response;
use worker::{
    D1DatabaseSession, Env,
    js_sys::{Object, Reflect},
    wasm_bindgen::{JsCast, JsValue},
};

use super::link::SESSION;
use crate::transport::request::{Cookie, attach, cookie};

const COOKIE: &str = "atlas_bookmark";
const LIFETIME: u32 = 120;
const SESSIONS: [&str; 2] = ["atlas_student_session", "atlas_admin_session"];

pub(crate) fn constraint<'a>(method: &Method, headers: &'a HeaderMap) -> &'a str {
    if let Some(bookmark) = cookie(headers, COOKIE).filter(|value| valid(value)) {
        return bookmark;
    }

    if writes(method) {
        "first-primary"
    } else {
        "first-unconstrained"
    }
}

pub(crate) fn valid(bookmark: &str) -> bool {
    (1..=128).contains(&bookmark.len())
        && bookmark
            .bytes()
            .all(|byte| byte.is_ascii_hexdigit() || byte == b'-')
}

pub(crate) fn writes(method: &Method) -> bool {
    !matches!(*method, Method::GET | Method::HEAD | Method::OPTIONS)
}

pub(crate) fn scope(env: &Env, method: &Method, headers: &HeaderMap) -> Env {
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

pub(crate) fn remember(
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
