use axum::http::HeaderMap;

use super::header;

pub fn fresh(headers: &HeaderMap, etag: &str) -> bool {
    header(headers, "if-none-match")
        .split(',')
        .map(str::trim)
        .any(|tag| tag == "*" || tag.strip_prefix("W/").unwrap_or(tag) == etag)
}
