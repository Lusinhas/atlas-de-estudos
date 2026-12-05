use serde_json::json;

use super::super::{Contract, common::get};

pub(super) fn register(doc: &mut Contract) {
    let mut media = get(
        "Mídia",
        "Consultar um objeto pela chave pública",
        "UnknownObject",
        vec![],
        &["404"],
    );
    media["description"] =
        json!("A chave pode conter barras. A resposta usa o tipo do arquivo.");
    media["parameters"] = [
        ("key", "path", true),
        ("Range", "header", false),
        ("If-Match", "header", false),
        ("If-None-Match", "header", false),
        ("If-Modified-Since", "header", false),
        ("If-Unmodified-Since", "header", false),
        ("If-Range", "header", false),
    ]
    .into_iter()
    .map(|(name, location, required)| {
        json!({
            "name": name,
            "in": location,
            "required": required,
            "schema": {"type": "string"}
        })
    })
    .collect();
    let content = json!({
        "*/*": {
            "schema": {
                "type": "string",
                "format": "binary"
            }
        }
    });
    let headers = json!({
        "ETag": {"schema": {"type": "string"}},
        "Last-Modified": {"schema": {"type": "string"}},
        "Accept-Ranges": {"schema": {"type": "string"}},
        "Content-Range": {"schema": {"type": "string"}}
    });
    media["responses"]["200"] = json!({
        "description": "Objeto completo.",
        "headers": headers,
        "content": content
    });
    media["responses"]["206"] = json!({
        "description": "Intervalo solicitado.",
        "headers": headers,
        "content": content
    });
    for (code, description) in [
        ("304", "Objeto inalterado."),
        ("412", "Precondição incompatível."),
        ("416", "Intervalo indisponível."),
    ] {
        media["responses"][code] = json!({
            "description": description,
            "headers": headers
        });
    }

    let mut head = media.clone();
    head["summary"] = json!("Consultar metadados sem enviar o corpo do objeto");
    for response in head["responses"].as_object_mut().unwrap().values_mut() {
        if let Some(fields) = response.as_object_mut() {
            fields.remove("content");
        }
    }

    doc.operation("get", "/api/assets/{key}", media);

    doc.operation("head", "/api/assets/{key}", head);

    doc.operation(
        "get",
        "/api/openapi.json",
        get(
            "Documentação",
            "Consultar o contrato OpenAPI",
            "OpenApiDocument",
            vec![],
            &[],
        ),
    );
}
