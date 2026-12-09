use serde::Serialize;
use worker::{js_sys, wasm_bindgen::JsCast, web_sys::WorkerGlobalScope};

#[derive(Clone, Serialize)]
pub struct RequestId(String);

impl RequestId {
    pub fn generate() -> Self {
        let scope = js_sys::global().unchecked_into::<WorkerGlobalScope>();

        Self(scope.crypto().expect("Worker crypto").random_uuid())
    }

    pub fn as_str(&self) -> &str {
        &self.0
    }
}

impl From<&str> for RequestId {
    fn from(value: &str) -> Self {
        Self(value.to_owned())
    }
}
