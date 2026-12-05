use crate::platform::http::request::header;
use crate::platform::http::response::{Failure, Result};
use axum::extract::Request;

pub fn require(req: &Request, env: &worker::Env) -> Result<()> {
    let key = worker::wasm_bindgen::JsValue::from_str("WEB_ORIGIN");
    let binding = worker::js_sys::Reflect::get(env, &key).map_err(|_| denied())?;

    if binding.is_undefined() {
        return check(req, None);
    }

    let value = binding.as_string().ok_or_else(denied)?;
    check(req, Some(&value))
}

pub(crate) fn check(req: &Request, configured: Option<&str>) -> Result<()> {
    let expected = match configured {
        Some(raw) => {
            let parsed = url::Url::parse(raw).map_err(|_| denied())?;
            let origin = parsed.origin().ascii_serialization();

            if !matches!(parsed.scheme(), "http" | "https")
                || parsed.as_str() != format!("{origin}/")
            {
                return Err(denied());
            }

            origin
        }
        None => {
            let host = req
                .uri()
                .authority()
                .map(|a| a.as_str())
                .unwrap_or_else(|| header(req.headers(), "host"));

            if host.is_empty() {
                return Err(denied());
            }

            let scheme = req.uri().scheme_str().unwrap_or_else(|| {
                if host.starts_with("127.0.0.1:") || host.starts_with("localhost:") {
                    "http"
                } else {
                    "https"
                }
            });
            format!("{scheme}://{host}")
        }
    };

    if header(req.headers(), "origin") != expected {
        return Err(denied());
    }

    Ok(())
}

fn denied() -> Failure {
    Failure(403, "ORIGIN_INVALID", "A origem da solicitação é inválida.")
}
