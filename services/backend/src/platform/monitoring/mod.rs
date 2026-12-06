mod incident;

pub(crate) use incident::{Dependency, Incident};
use worker::wasm_bindgen::JsCast;

#[derive(Clone, serde::Serialize)]
pub(crate) struct RequestId(String);

impl RequestId {
    pub(crate) fn generate() -> Self {
        let scope = worker::js_sys::global()
            .unchecked_into::<worker::web_sys::WorkerGlobalScope>();

        Self(scope.crypto().expect("Worker crypto").random_uuid())
    }

    pub(crate) fn as_str(&self) -> &str {
        &self.0
    }
}

#[cfg(test)]
#[path = "../../../tests/monitoring/incidents.rs"]
mod tests;
