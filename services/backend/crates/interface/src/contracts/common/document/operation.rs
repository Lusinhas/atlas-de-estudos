use serde_json::{Value, json};
use utoipa::openapi::path::HttpMethod;

use super::responses::{errors, identify};

const OPEN: [&str; 4] = [
    "/api/health",
    "/api/sections",
    "/api/site",
    "/api/site/icon/{key}",
];

pub(super) fn complete(method: &str, path: &str, operation: &mut Value) {
    let authenticated = !OPEN.contains(&path);
    if authenticated {
        operation["security"] = json!([{"studentSession": []}, {}]);
    }
    parameters(path, operation);

    let responses = operation["responses"]
        .as_object_mut()
        .expect("response map");
    errors(path, authenticated, responses);

    for response in responses.values_mut() {
        identify(method, response);
    }
}

fn parameters(path: &str, operation: &mut Value) {
    let parameters = operation
        .as_object_mut()
        .expect("operation object")
        .entry("parameters")
        .or_insert_with(|| json!([]))
        .as_array_mut()
        .expect("parameters array");
    for name in path.split('/').filter_map(|segment| {
        segment
            .strip_prefix('{')
            .and_then(|name| name.strip_suffix('}'))
    }) {
        if !parameters.iter().any(|param| param["name"] == name) {
            parameters.push(json!({
                "name": name,
                "in": "path",
                "required": true,
                "schema": {"type": "string"}
            }));
        }
    }
}

pub(super) fn id(method: &str, path: &str) -> String {
    let segments = path
        .split(|ch: char| !ch.is_ascii_alphanumeric())
        .filter(|part| !part.is_empty())
        .collect::<Vec<_>>()
        .join("_");
    format!("{method}_{segments}")
}

pub(super) fn http_method(method: &str) -> HttpMethod {
    match method {
        "get" => HttpMethod::Get,
        "head" => HttpMethod::Head,
        "post" => HttpMethod::Post,
        "put" => HttpMethod::Put,
        "patch" => HttpMethod::Patch,
        "delete" => HttpMethod::Delete,
        _ => panic!("unsupported HTTP method: {method}"),
    }
}
