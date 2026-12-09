use worker::wasm_bindgen::JsCast;

#[derive(Clone, serde::Serialize)]
pub struct RequestId(String);

impl RequestId {
    pub fn generate() -> Self {
        let scope = worker::js_sys::global()
            .unchecked_into::<worker::web_sys::WorkerGlobalScope>();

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
