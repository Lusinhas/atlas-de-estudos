#[cfg(not(target_arch = "wasm32"))]
use std::io::Read;
#[cfg(target_arch = "wasm32")]
use worker::wasm_bindgen::JsCast;

pub(crate) fn random(size: usize) -> String {
    let mut bytes = vec![0; size];
    fill(&mut bytes);

    hex::encode(bytes)
}

#[cfg(target_arch = "wasm32")]
fn fill(bytes: &mut [u8]) {
    let scope = worker::js_sys::global().unchecked_into::<web_sys::WorkerGlobalScope>();

    scope
        .crypto()
        .expect("Worker crypto")
        .get_random_values_with_u8_array(bytes)
        .expect("secure entropy");
}

#[cfg(not(target_arch = "wasm32"))]
fn fill(bytes: &mut [u8]) {
    std::fs::File::open("/dev/urandom")
        .and_then(|mut f| f.read_exact(bytes))
        .expect("secure entropy");
}
