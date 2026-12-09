use serde_json::{Value, json};

use super::super::{
    Contract,
    common::get,
    types::{nullable, object, reference},
};
use super::{KEY, TAG, caching, revalidation};

pub(super) fn register(doc: &mut Contract) {
    let mut read = get(
        TAG,
        "Consultar o nome e o ícone do site",
        "Site",
        vec![revalidation()],
        &[],
    );
    read["description"] = json!(concat!(
        "Responde sem sessão, inclusive quando a instalação exige login. ",
        "`version` muda a cada alteração e repete-se na ETag. Caches ",
        "compartilhados podem guardar a resposta por 60 segundos, e o ",
        "navegador revalida a cada uso."
    ));
    read["responses"]["200"]["headers"] = caching();
    read["responses"]["304"] = json!({
        "description": "Identidade inalterada.",
        "headers": caching()
    });

    doc.operation("get", "/api/site", read);
    doc.schema("Site", site());
    doc.schema("SiteIcon", icon());
}

fn site() -> Value {
    object(
        &["name", "shortName", "icon", "version"],
        json!({
            "name": {
                "type": "string",
                "minLength": 1,
                "maxLength": 60
            },
            "shortName": {
                "type": "string",
                "minLength": 1,
                "maxLength": 20
            },
            "icon": nullable(reference("SiteIcon")),
            "version": {
                "type": "string",
                "pattern": "^[0-9a-f]{16}$"
            }
        }),
    )
}

fn icon() -> Value {
    let side = json!({
        "type": "integer",
        "minimum": 192,
        "maximum": 1024
    });

    object(
        &["key", "url", "width", "height"],
        json!({
            "key": {
                "type": "string",
                "pattern": KEY
            },
            "url": {"type": "string"},
            "width": side,
            "height": side
        }),
    )
}
