use axum::{extract::Request, response::Response};

use crate::{
    platform::crypto::hash,
    transport::{
        request::{Cookie, attach as set, cookie},
        response::Result,
    },
};

const COOKIE: &str = "atlas_student_session";

pub(in crate::features::student) fn token(req: &Request) -> Option<String> {
    let value = cookie(req.headers(), COOKIE)?;

    (value.len() == 64 && value.bytes().all(|ch| ch.is_ascii_hexdigit()))
        .then(|| hash(value.as_bytes()))
}

pub(in crate::features::student) fn attach(
    response: &mut Response,
    req: &Request,
    value: &str,
    max_age: Option<u32>,
) -> Result<()> {
    let session = Cookie {
        name: COOKIE,
        value,
        age: max_age,
        site: "Lax",
        script: false,
    };

    set(response, req.headers(), session)
}
