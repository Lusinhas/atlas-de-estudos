use serde_json::json;

use super::Contract;

pub(super) use super::common::{array, object, reference};
pub(super) use records::{fields, items, nullable, optional, page};

mod category;
mod facets;
mod records;

pub(super) fn register(doc: &mut Contract) {
    category::register(doc);
    facets::register(doc);
    doc.schema("UnknownObject", json!({"type": "object"}));
    doc.schema(
        "OpenApiDocument",
        object(
            &["openapi", "info", "paths"],
            json!({
                "openapi": {"type": "string"},
                "info": reference("UnknownObject"),
                "servers": array("UnknownObject"),
                "paths": reference("UnknownObject"),
                "components": reference("UnknownObject")
            }),
        ),
    );
    doc.schema(
        "Error",
        object(
            &["error"],
            json!({
                "error": object(
                    &["code", "message", "requestId"],
                    fields(&["code", "message", "requestId"], &[], &[])
                )
            }),
        ),
    );
}
