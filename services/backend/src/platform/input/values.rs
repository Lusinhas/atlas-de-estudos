use sha2::{Digest, Sha256};
use worker::{D1Result, Env, Request, Result, js_sys::Date, wasm_bindgen::JsValue};

pub fn same_origin(req: &Request, env: &Env) -> Result<bool> {
    let own = req.url()?.origin().ascii_serialization();
    let configured = env.var("WEB_ORIGIN").ok().map(|value| value.to_string());
    let expected = configured.filter(|value| !value.is_empty()).unwrap_or(own);
    Ok(req.headers().get("origin")?.as_deref() == Some(expected.as_str()))
}

pub fn digest(value: &str) -> String {
    format!("{:x}", Sha256::digest(value.as_bytes()))
}

pub fn epoch() -> u64 {
    Date::now() as u64
}

pub fn instant(at: u64) -> String {
    Date::new(&JsValue::from_f64(at as f64))
        .to_iso_string()
        .into()
}

pub fn changes(result: &D1Result) -> Result<usize> {
    Ok(result
        .meta()?
        .and_then(|value| value.changes)
        .unwrap_or_default())
}
