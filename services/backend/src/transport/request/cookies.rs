use axum::http::{HeaderMap, HeaderValue, header::SET_COOKIE};
use axum::response::Response;

use super::header;
use crate::transport::response::{Failure, Result};

pub(crate) struct Cookie<'a> {
    pub name: &'a str,
    pub value: &'a str,
    pub age: Option<u32>,
    pub site: &'static str,
    pub script: bool,
}

pub(crate) fn cookie<'a>(headers: &'a HeaderMap, name: &str) -> Option<&'a str> {
    header(headers, "cookie")
        .split(';')
        .filter_map(|part| part.trim().split_once('='))
        .find(|(key, _)| *key == name)
        .map(|(_, value)| value)
}

fn secure(headers: &HeaderMap) -> bool {
    let origin = url::Url::parse(header(headers, "origin")).ok();
    let local = origin.is_some_and(|url| {
        url.scheme() == "http"
            && matches!(url.host_str(), Some("127.0.0.1" | "localhost" | "[::1]"))
    });

    !local
}

pub(crate) fn attach(
    response: &mut Response,
    request: &HeaderMap,
    cookie: Cookie,
) -> Result<()> {
    let lifetime = cookie
        .age
        .map_or_else(String::new, |seconds| format!("; Max-Age={seconds}"));
    let only = if cookie.script { "" } else { "; HttpOnly" };
    let secure = if secure(request) { "; Secure" } else { "" };
    let raw = format!(
        "{}={}; Path=/; SameSite={}{lifetime}{secure}{only}",
        cookie.name, cookie.value, cookie.site
    );

    response.headers_mut().append(
        SET_COOKIE,
        HeaderValue::from_str(&raw).map_err(|_| Failure::input())?,
    );

    Ok(())
}
