#[cfg_attr(not(target_arch = "wasm32"), allow(dead_code))]
pub(crate) mod message;
#[cfg(target_arch = "wasm32")]
mod room;
mod socket;

use std::sync::Arc;

use axum::{Extension, Router, http::Uri, routing::get};
use serde_json::json;
use worker::{Context, Env, Headers, Method, RequestInit, Stub, wasm_bindgen::JsValue};

use atlas_infrastructure::crypto::hash;
use atlas_interface::{request::query, response::Result};
use message::{Notice, PEER, Peer};

const BINDING: &str = "NOTEBOOK_ROOMS";

pub(crate) fn routes() -> Router<Env> {
    Router::new().route("/api/notebook/live", get(socket::connect))
}

pub(crate) fn client(uri: &Uri) -> Result<Option<String>> {
    message::client(query(uri, "client").as_deref())
}

pub(crate) async fn announce(
    env: &Env,
    context: Option<Extension<Arc<Context>>>,
    student: &str,
    cursor: u64,
    origin: Option<String>,
) {
    let notice = Notice {
        cursor: cursor.to_string(),
        origin,
    };
    let body = serde_json::to_string(&notice).unwrap_or_default();
    let task = deliver(env.clone(), student.to_owned(), "notify", body);

    match context {
        Some(Extension(context)) => context.wait_until(task),
        None => task.await,
    }
}

pub(crate) async fn close(env: &Env, student: &str, token_hash: &str) {
    let body = json!({ "session": tag(token_hash) }).to_string();

    deliver(env.clone(), student.to_owned(), "close", body).await;
}

pub(crate) async fn revoke(env: &Env, student: &str, keep: Option<&str>) {
    let body = json!({ "except": keep.map(tag) }).to_string();

    deliver(env.clone(), student.to_owned(), "close", body).await;
}

pub(crate) fn tag(token_hash: &str) -> String {
    hash(format!("atlas:notebook:live:{token_hash}").as_bytes())
}

async fn deliver(env: Env, student: String, path: &'static str, body: String) {
    let Ok(stub) = room(&env, &student) else {
        return;
    };

    if let Ok(request) = internal(path, Some(body), None) {
        let _ = stub.fetch_with_request(request).await;
    }
}

fn room(env: &Env, student: &str) -> worker::Result<Stub> {
    env.durable_object(BINDING)?
        .id_from_name(student)?
        .get_stub()
}

fn internal(
    path: &str,
    body: Option<String>,
    peer: Option<&Peer>,
) -> worker::Result<worker::Request> {
    let headers = Headers::new();
    let mut init = RequestInit::new();

    if let Some(peer) = peer {
        headers.set("upgrade", "websocket")?;
        headers.set(PEER, &serde_json::to_string(peer)?)?;
    }

    let method = if body.is_some() {
        Method::Post
    } else {
        Method::Get
    };
    init.with_method(method).with_headers(headers);
    init.with_body(body.map(|text| JsValue::from_str(&text)));

    worker::Request::new_with_init(&format!("https://notebook.room/{path}"), &init)
}
