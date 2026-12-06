use serde_json::json;

use super::super::{
    Contract,
    common::{get, query},
};

pub(super) fn register(doc: &mut Contract) {
    let mut health = get(
        "Catálogo",
        "Consultar estado do serviço",
        "Health",
        vec![],
        &[],
    );
    health["description"] = json!(
        "Consulta a configuração mínima do banco e testa uma leitura de metadados de mídia."
    );
    health["responses"]["503"] = health["responses"]["200"].clone();
    health["responses"]["503"]["description"] =
        json!("Um componente do serviço está indisponível.");

    doc.operation("get", "/api/health", health);

    for (path, summary, schema) in [
        ("/api/catalog", "Consultar o inventário público", "Catalog"),
        ("/api/institutions", "Listar instituições", "Institutions"),
        (
            "/api/dashboard",
            "Consultar destaques do acervo",
            "Dashboard",
        ),
    ] {
        doc.operation("get", path, get("Catálogo", summary, schema, vec![], &[]));
    }

    let search = json!([
        {
            "name": "search",
            "in": "query",
            "required": true,
            "schema": {
                "type": "string",
                "minLength": 2,
                "maxLength": 160
            }
        },
        query(
            "limit",
            "Quantidade por categoria.",
            json!({
                "type": "integer",
                "minimum": 1,
                "maximum": 20,
                "default": 12
            })
        )
    ]);

    doc.operation(
        "get",
        "/api/search",
        get(
            "Catálogo",
            "Buscar em coleções públicas",
            "Search",
            search.as_array().unwrap().clone(),
            &["400"],
        ),
    );
}
