use serde_json::Value;

use crate::transport::response::{Failure, Result};

#[cfg(target_arch = "wasm32")]
use wasm_bindgen::prelude::*;
#[cfg(target_arch = "wasm32")]
use wasm_bindgen_futures::JsFuture;
#[cfg(target_arch = "wasm32")]
use worker::js_sys::Promise;

pub(super) enum Ceremony {
    CreateOptions,
    GetOptions,
    VerifyCreation,
    VerifyAssertion,
}

#[cfg(target_arch = "wasm32")]
#[wasm_bindgen(module = "/src/features/factors/passkey/ceremony.js")]
extern "C" {
    #[wasm_bindgen(js_name = runCeremony)]
    fn run_ceremony(name: &str, input: JsValue) -> Promise;
}

#[cfg(target_arch = "wasm32")]
pub(super) async fn run(ceremony: Ceremony, input: Value) -> Result<Value> {
    let input = input
        .serialize(&serde_wasm_bindgen::Serializer::json_compatible())
        .map_err(|_| Failure::input())?;
    let name = match ceremony {
        Ceremony::CreateOptions => "create",
        Ceremony::GetOptions => "get",
        Ceremony::VerifyCreation => "verifyCreation",
        Ceremony::VerifyAssertion => "verifyAssertion",
    };
    let reply = JsFuture::from(run_ceremony(name, input))
        .await
        .map_err(|_| Failure::denied())?;

    serde_wasm_bindgen::from_value(reply).map_err(|_| Failure::denied())
}

#[cfg(target_arch = "wasm32")]
use serde::Serialize;

#[cfg(not(target_arch = "wasm32"))]
pub(super) async fn run(_: Ceremony, _: Value) -> Result<Value> {
    Err(Failure(
        503,
        "MFA_UNAVAILABLE",
        "A verificação requer o runtime do Worker.",
    ))
}
