use axum::{
    http::{HeaderMap, HeaderValue, header::SET_COOKIE},
    response::Response,
};
use url::Url;

use super::header;
use crate::models::{Failure, Result};

pub struct Cookie<'a> {
    pub name: &'a str,
    pub value: &'a str,
    pub age: Option<u32>,
    pub site: &'static str,
    pub script: bool,
}

pub fn cookie<'a>(headers: &'a HeaderMap, name: &str) -> Option<&'a str> {
    header(headers, "cookie")
        .split(';')
        .filter_map(|part| part.trim().split_once('='))
        .find(|(key, _)| *key == name)
        .map(|(_, value)| value)
}

fn secure(headers: &HeaderMap) -> bool {
    let origin = Url::parse(header(headers, "origin")).ok();
    let local = origin.is_some_and(|url| {
        url.scheme() == "http"
            && matches!(url.host_str(), Some("127.0.0.1" | "localhost" | "[::1]"))
    });

    !local
}

pub fn attach(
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

#[cfg(test)]
mod tests {
    use axum::{body::Body, http::HeaderMap, response::Response};

    use super::{Cookie, attach, cookie};

    #[test]
    fn every_session_cookie_is_secure_unless_the_origin_is_local_http() {
        let issued = |origin: Option<&str>| {
            let mut headers = HeaderMap::new();
            let mut response = Response::new(Body::empty());
            let session = Cookie {
                name: "atlas_admin_session",
                value: "token",
                age: Some(60),
                site: "Strict",
                script: false,
            };

            if let Some(origin) = origin {
                headers.insert("origin", origin.parse().unwrap());
            }

            attach(&mut response, &headers, session).unwrap();
            response.headers()["set-cookie"]
                .to_str()
                .unwrap()
                .to_owned()
        };

        for origin in [
            None,
            Some("https://estudo.example"),
            Some("http://estudo.example"),
        ] {
            assert!(issued(origin).ends_with("; Secure; HttpOnly"), "{origin:?}");
        }

        let local = issued(Some("http://localhost:8787"));
        let mut headers = HeaderMap::new();

        headers.insert("cookie", "a=1; atlas_admin_session=abc".parse().unwrap());

        assert_eq!(
            local,
            "atlas_admin_session=token; Path=/; SameSite=Strict; Max-Age=60; HttpOnly"
        );
        assert_eq!(cookie(&headers, "atlas_admin_session"), Some("abc"));
        assert_eq!(cookie(&headers, "atlas_admin_csrf"), None);
    }
}
