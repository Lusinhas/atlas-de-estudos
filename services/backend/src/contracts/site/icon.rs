use serde_json::{Value, json};

use super::super::{Contract, common::get};
use super::{KEY, TAG, caching, revalidation};

pub(super) fn register(doc: &mut Contract) {
    let mut read = get(
        TAG,
        "Consultar o ícone do site",
        "UnknownObject",
        vec![key(), revalidation()],
        &["404"],
    );
    read["description"] = json!(concat!(
        "Entrega sem sessão um ícone PNG, WebP ou JPEG enviado pela ",
        "administração. A chave é o SHA-256 do arquivo com a extensão, então ",
        "o conteúdo de cada endereço nunca muda e a resposta usa cache ",
        "imutável de um ano."
    ));
    read["responses"]["200"] = json!({
        "description": "Ícone completo.",
        "headers": caching(),
        "content": {
            "image/png": binary(),
            "image/jpeg": binary(),
            "image/webp": binary()
        }
    });
    read["responses"]["304"] = json!({
        "description": "Ícone inalterado.",
        "headers": caching()
    });

    doc.operation("get", "/api/site/icon/{key}", read);
}

fn key() -> Value {
    json!({
        "name": "key",
        "in": "path",
        "required": true,
        "schema": {
            "type": "string",
            "pattern": KEY
        }
    })
}

fn binary() -> Value {
    json!({
        "schema": {
            "type": "string",
            "format": "binary"
        }
    })
}
