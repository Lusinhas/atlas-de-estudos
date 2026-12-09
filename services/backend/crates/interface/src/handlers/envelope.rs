use axum::{
    body::{Body, to_bytes},
    extract::Request,
    http::{HeaderValue, StatusCode},
    middleware::Next,
    response::{IntoResponse, Response},
};
use serde_json::{Value, json};

use crate::models::{Failure, RequestId};

pub async fn missing() -> Response {
    Failure::missing().into_response()
}

pub async fn finish(mut req: Request, next: Next) -> Response {
    let id = req
        .extensions_mut()
        .remove::<RequestId>()
        .unwrap_or_else(RequestId::generate);
    let mut response = next.run(req).await;
    let status = response.status();

    if (status.is_client_error() || status.is_server_error())
        && response.headers().get("content-range").is_none()
    {
        let (parts, body) = response.into_parts();
        let bytes = to_bytes(body, 2_000_000).await.unwrap_or_default();
        let parsed = serde_json::from_slice::<Value>(&bytes);
        let mut value = parsed.unwrap_or_else(|_| {
            let code = match status {
                StatusCode::METHOD_NOT_ALLOWED => "METHOD_NOT_ALLOWED",
                StatusCode::PAYLOAD_TOO_LARGE => "PAYLOAD_TOO_LARGE",
                _ => "INVALID_INPUT",
            };
            let message = "Não foi possível atender à solicitação.";
            json!({ "error": { "code": code, "message": message } })
        });

        if let Some(error) = value.get_mut("error") {
            error["requestId"] = json!(id.as_str());
        }

        response = Response::from_parts(parts, Body::from(value.to_string()));
        response
            .headers_mut()
            .insert("content-type", HeaderValue::from_static("application/json"));
        response.headers_mut().remove("content-length");
    }

    let headers = response.headers_mut();

    headers.insert("x-request-id", id.as_str().parse().unwrap());
    headers
        .entry("cache-control")
        .or_insert(HeaderValue::from_static("no-store"));
    headers.insert(
        "x-content-type-options",
        HeaderValue::from_static("nosniff"),
    );

    response
}
