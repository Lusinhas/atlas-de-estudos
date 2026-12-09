use axum::{Router, http::header, routing::get};
use worker::Env;

pub const DOCUMENT: &str = include_str!(concat!(env!("OUT_DIR"), "/openapi.json"));

pub fn routes() -> Router<Env> {
    Router::new().route("/api/openapi.json", get(serve))
}

async fn serve() -> ([(header::HeaderName, &'static str); 1], &'static str) {
    ([(header::CONTENT_TYPE, "application/json")], DOCUMENT)
}
