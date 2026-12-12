use serde_json::{Map, Value, json};

const HIDDEN: &str =
    "Material ausente ou seção oculta aos estudantes (`SECTION_HIDDEN`).";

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

pub(super) fn errors(
    path: &str,
    authenticated: bool,
    responses: &mut Map<String, Value>,
) {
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

pub(super) fn identify(method: &str, response: &mut Value) {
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
