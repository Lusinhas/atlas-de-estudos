use serde_json::{Map, Value, json};
use utoipa::openapi::path::HttpMethod;

const HIDDEN: &str =
    "Material ausente ou seção oculta aos estudantes (`SECTION_HIDDEN`).";

const OPEN: [&str; 4] = [
    "/api/health",
    "/api/sections",
    "/api/site",
    "/api/site/icon/{key}",
];

const HIDEABLE: [&str; 14] = [
    "assessments",
    "courses",
    "essay-library",
    "essays",
    "exams",
    "lessons",
    "models",
    "offline",
    "questions",
    "repertoires",
    "simulations",
    "strategies",
    "surprise-training",
    "training",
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

fn errors(path: &str, authenticated: bool, responses: &mut Map<String, Value>) {
    if hideable(path) {
        responses.insert("404".into(), error(HIDDEN));
    }

    for (code, description) in [
        ("500", "Falha interna."),
        ("405", "Método indisponível neste endereço."),
    ] {
        responses.entry(code).or_insert_with(|| error(description));
    }

    if authenticated {
        responses
            .entry("401")
            .or_insert_with(|| error("Credencial ausente, inválida ou expirada."));
    }
}

fn hideable(path: &str) -> bool {
    path.strip_prefix("/api/")
        .and_then(|rest| rest.split('/').next())
        .is_some_and(|resource| HIDEABLE.contains(&resource))
}

fn identify(method: &str, response: &mut Value) {
    let fields = response.as_object_mut().expect("response object");
    if method == "head" {
        fields.remove("content");
    }

    let headers = fields.entry("headers").or_insert_with(|| json!({}));
    headers["X-Request-Id"] = json!({
        "description": "Identificador de correlação criado pelo servidor.",
        "schema": {
            "type": "string",
            "format": "uuid"
        }
    });
}

fn error(description: &str) -> Value {
    json!({
        "description": description,
        "content": {"application/json": {"schema": {"$ref": "#/components/schemas/Error"}}}
    })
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
