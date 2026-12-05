use axum::{
    http::{HeaderValue, StatusCode},
    response::{IntoResponse, Response},
};
use serde_json::json;
use worker::wasm_bindgen::JsCast;

pub async fn missing() -> Response {
    super::Error::missing().into_response()
}

pub async fn finish(
    req: axum::extract::Request,
    next: axum::middleware::Next,
) -> Response {
    let id = worker::js_sys::global()
        .unchecked_into::<worker::web_sys::WorkerGlobalScope>()
        .crypto()
        .unwrap()
        .random_uuid();
    let mut response = next.run(req).await;
    let status = response.status();

    if (status.is_client_error() || status.is_server_error())
        && response.headers().get("content-range").is_none()
    {
        let (parts, body) = response.into_parts();
        let bytes = axum::body::to_bytes(body, 2_000_000)
            .await
            .unwrap_or_default();
        let parsed = serde_json::from_slice::<serde_json::Value>(&bytes);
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
            error["requestId"] = json!(id);
        }

        response =
            Response::from_parts(parts, axum::body::Body::from(value.to_string()));
        response
            .headers_mut()
            .insert("content-type", HeaderValue::from_static("application/json"));
        response.headers_mut().remove("content-length");
    }

    let headers = response.headers_mut();

    headers.insert("x-request-id", id.parse().unwrap());
    headers
        .entry("cache-control")
        .or_insert(HeaderValue::from_static("no-store"));
    headers.insert(
        "x-content-type-options",
        HeaderValue::from_static("nosniff"),
    );

    response
}
