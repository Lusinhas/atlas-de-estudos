use axum::{http::HeaderValue, response::Response};

pub(crate) fn private(mut response: Response) -> Response {
    let headers = response.headers_mut();

    headers.insert(
        "cache-control",
        HeaderValue::from_static("private, no-store"),
    );
    headers.append("vary", HeaderValue::from_static("Cookie"));

    response
}
