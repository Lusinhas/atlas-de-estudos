use axum::{Router, http::header, routing::get};

const DOCUMENT: &str = include_str!(concat!(env!("OUT_DIR"), "/openapi.json"));

pub(crate) fn routes() -> Router<worker::Env> {
    Router::new().route("/api/openapi.json", get(serve))
}

async fn serve() -> ([(header::HeaderName, &'static str); 1], &'static str) {
    ([(header::CONTENT_TYPE, "application/json")], DOCUMENT)
}
