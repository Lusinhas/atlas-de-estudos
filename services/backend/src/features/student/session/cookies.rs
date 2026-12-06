use axum::{extract::Request, http::header::SET_COOKIE, response::Response};

use crate::{
    platform::crypto::hash,
    transport::{
        request::header,
        response::{Failure, Result},
    },
};

const COOKIE: &str = "atlas_student_session";

pub(in crate::features::student) fn token(req: &Request) -> Option<String> {
    let (_, value) = header(req.headers(), "cookie")
        .split(';')
        .filter_map(|part| part.trim().split_once('='))
        .find(|(name, _)| *name == COOKIE)?;

    (value.len() == 64 && value.bytes().all(|ch| ch.is_ascii_hexdigit()))
        .then(|| hash(value.as_bytes()))
}

pub(in crate::features::student) fn attach(
    response: &mut Response,
    req: &Request,
    value: &str,
    max_age: Option<u32>,
) -> Result<()> {
    let origin = header(req.headers(), "origin");
    let local = url::Url::parse(origin).ok().is_some_and(|url| {
        url.scheme() == "http"
            && matches!(url.host_str(), Some("127.0.0.1" | "localhost" | "[::1]"))
    });
    let secure = if local { "" } else { "; Secure" };
    let lifetime =
        max_age.map_or_else(String::new, |seconds| format!("; Max-Age={seconds}"));
    let cookie =
        format!("{COOKIE}={value}; Path=/; HttpOnly; SameSite=Lax{lifetime}{secure}");
    response
        .headers_mut()
        .append(SET_COOKIE, cookie.parse().map_err(|_| Failure::input())?);

    Ok(())
}
