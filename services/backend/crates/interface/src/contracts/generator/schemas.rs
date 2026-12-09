use std::collections::BTreeSet;

use serde_json::Value;

pub(super) fn reachable(spec: &Value) {
    let schemas = spec["components"]["schemas"]
        .as_object()
        .expect("schema map");
    let mut pending = Vec::new();
    references(&spec["paths"], &mut pending);
    let mut reachable = BTreeSet::new();

    while let Some(reference) = pending.pop() {
        let name = reference
            .strip_prefix("#/components/schemas/")
            .expect("OpenAPI references must point to local public schemas");
        if reachable.insert(name) {
            let schema = schemas
                .get(name)
                .unwrap_or_else(|| panic!("missing schema {name}"));
            references(schema, &mut pending);
        }
    }

    assert_eq!(
        reachable.len(),
        schemas.len(),
        "unreachable schema in public OpenAPI"
    );
}

fn references<'a>(value: &'a Value, output: &mut Vec<&'a str>) {
    match value {
        Value::Object(fields) => {
            if let Some(reference) = value["$ref"].as_str() {
                output.push(reference);
            }

            for child in fields.values() {
                references(child, output);
            }
        }
        Value::Array(items) => {
            for child in items {
                references(child, output);
            }
        }
        _ => {}
    }
}
