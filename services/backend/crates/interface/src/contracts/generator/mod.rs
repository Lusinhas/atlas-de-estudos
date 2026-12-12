use std::{env, fs, path::PathBuf};

#[path = "../mod.rs"]
mod openapi;
mod schemas;
mod verify;

fn main() {
    println!("cargo:rerun-if-changed=src/contracts");
    let output = PathBuf::from(env::var_os("OUT_DIR").expect("Cargo output directory"));
    let document = openapi::document().to_json().expect("serialize OpenAPI");
    let spec = serde_json::from_str(&document).expect("read compiled OpenAPI");
    verify::operations(&spec);
    schemas::reachable(&spec);

    fs::write(output.join("openapi.json"), document).expect("write OpenAPI");
}
