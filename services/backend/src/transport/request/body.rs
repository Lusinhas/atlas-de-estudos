use crate::transport::response::{Failure, Result};
use axum::body::{Body, to_bytes};
use axum::extract::Request;
use axum::http::{HeaderMap, Uri};
use serde_json::Value;

pub fn header<'a>(headers: &'a HeaderMap, name: &str) -> &'a str {
    headers
        .get(name)
        .and_then(|v| v.to_str().ok())
        .unwrap_or("")
}

pub fn query(uri: &Uri, key: &str) -> Option<String> {
    url::form_urlencoded::parse(uri.query()?.as_bytes())
        .find(|(k, _)| k == key)
        .map(|(_, v)| v.into_owned())
}

pub fn queries(uri: &Uri, key: &str) -> Vec<String> {
    let raw = uri.query().unwrap_or_default();

    url::form_urlencoded::parse(raw.as_bytes())
        .filter(|(k, _)| k == key)
        .map(|(_, v)| v.into_owned())
        .collect()
}

pub fn field<'a>(v: &'a Value, key: &str, max: usize) -> Result<&'a str> {
    v[key]
        .as_str()
        .filter(|s| !s.trim().is_empty() && s.len() <= max)
        .ok_or_else(Failure::input)
}

pub fn identifier(s: &str) -> Result<&str> {
    if s.is_empty() || s.len() > 256 || s.chars().any(char::is_control) {
        return Err(Failure::input());
    }

    Ok(s)
}

pub async fn json_body(req: Request, limit: usize) -> Result<Value> {
    let data = to_bytes(req.into_body(), limit)
        .await
        .map_err(|_| Failure::large())?;
    serde_json::from_slice(&data).map_err(|_| Failure::input())
}

pub async fn form(req: Request, limit: usize) -> Result<worker::FormData> {
    let (parts, body) = req.into_parts();
    let bytes = to_bytes(body, limit).await.map_err(|_| Failure::large())?;
    let mut req =
        worker::Request::try_from(Request::from_parts(parts, Body::from(bytes)))?;
    req.form_data().await.map_err(|_| Failure::input())
}

pub fn page(uri: &Uri, key: &str, default: usize, max: usize) -> Result<usize> {
    match query(uri, key) {
        None => Ok(default),
        Some(s) => s
            .parse::<usize>()
            .ok()
            .filter(|n| (1..=max).contains(n))
            .ok_or_else(Failure::input),
    }
}
