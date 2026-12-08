use serde_json::{Value, json};

pub(in crate::openapi) fn option(name: &str) -> Value {
    query(
        name,
        "Valor aceito como filtro da coleção.",
        json!({"type": "string"}),
    )
}

pub(in crate::openapi) fn options(names: &[&str]) -> Vec<Value> {
    names
        .iter()
        .map(|name| {
            query(
                name,
                "Aceita repetições e valores separados por vírgula.",
                json!({
                    "type": "array",
                    "items": {"type": "string"}
                }),
            )
        })
        .collect()
}

pub(in crate::openapi) fn sort() -> Value {
    query(
        "sort",
        "A ordem padrão é a mais recente. Um valor desconhecido mantém o padrão.",
        json!({
            "type": "string",
            "enum": ["newest", "oldest"],
            "default": "newest"
        }),
    )
}

pub(in crate::openapi) fn query(name: &str, description: &str, schema: Value) -> Value {
    json!({
        "name": name,
        "in": "query",
        "required": false,
        "description": description,
        "schema": schema
    })
}

pub(in crate::openapi) fn list(mut parameters: Vec<Value>) -> Vec<Value> {
    parameters.extend([
        page_parameter("page", "Página a partir de 1.", 10000, 1),
        page_parameter("pageSize", "Quantidade máxima por página.", 100, 24),
    ]);

    parameters
}

fn page_parameter(name: &str, description: &str, maximum: u32, default: u32) -> Value {
    query(
        name,
        description,
        json!({
            "type": "integer",
            "minimum": 1,
            "maximum": maximum,
            "default": default
        }),
    )
}
