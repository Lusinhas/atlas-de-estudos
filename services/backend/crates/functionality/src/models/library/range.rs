use axum::{
    body::Body,
    http::{StatusCode, response::Builder},
    response::Response,
};
use worker::{GetOptionsBuilder, Range};

use super::{Conditions, conditions::interval};

pub(crate) fn window<'a>(
    response: Builder,
    request: GetOptionsBuilder<'a>,
    conditions: &Conditions,
    size: u64,
) -> Result<(Builder, GetOptionsBuilder<'a>), Response> {
    let Some(header) = conditions.range() else {
        return Ok((response.header("content-length", size), request));
    };
    let Some((start, end)) = interval(header, size) else {
        return Err(unsatisfiable(response, size));
    };
    let length = end - start + 1;
    let response = response
        .status(StatusCode::PARTIAL_CONTENT)
        .header("content-length", length)
        .header("content-range", format!("bytes {start}-{end}/{size}"));
    let request = request.range(Range::OffsetWithLength {
        offset: start,
        length,
    });

    Ok((response, request))
}

fn unsatisfiable(response: Builder, size: u64) -> Response {
    response
        .status(StatusCode::RANGE_NOT_SATISFIABLE)
        .header("content-range", format!("bytes */{size}"))
        .body(Body::empty())
        .unwrap()
}
