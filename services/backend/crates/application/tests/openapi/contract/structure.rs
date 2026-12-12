use std::collections::BTreeSet;

use serde_json::Value;

use super::coverage::{is_method, security};
use super::privacy::components;

pub(super) fn validate(doc: &Value) {
    let official: Value = serde_json::from_str(include_str!("schema.json")).unwrap();
    let validator =
        jsonschema::validator_for(&official).expect("OpenAPI 3.1 meta-schema");
    if let Err(error) = validator.validate(doc) {
        panic!("invalid OpenAPI document at {}", error.instance_path());
    }

    for (name, schema) in doc["components"]["schemas"]
        .as_object()
        .expect("components")
    {
        jsonschema::draft202012::meta::validate(schema)
            .unwrap_or_else(|error| panic!("invalid component {name}: {error}"));
    }
    components(doc);
    references(doc, doc);

    let mut ids = BTreeSet::new();
    for (path, item) in doc["paths"].as_object().expect("paths") {
        for (method, op) in item.as_object().expect("operations") {
            if !is_method(method) {
                continue;
            }

            let label = format!("{method} {path}");
            assert!(
                !op["responses"].as_object().expect(&label).is_empty(),
                "{label}"
            );
            if let Some(id) = op["operationId"].as_str() {
                assert!(ids.insert(id), "duplicate operationId {id}");
            }
            parameters(item, op, path);
            security(doc, op, path);
        }
    }
}

fn references(root: &Value, node: &Value) {
    if let Some(target) = node.get("$ref") {
        let pointer = target
            .as_str()
            .and_then(|s| s.strip_prefix("#/"))
            .expect("all references must resolve inside the document");
        assert!(
            root.pointer(&format!("/{pointer}")).is_some(),
            "unresolved {target}"
        );
    }

    match node {
        Value::Array(items) => items.iter().for_each(|item| references(root, item)),
        Value::Object(items) => items.values().for_each(|item| references(root, item)),
        _ => {}
    }
}

fn parameters(item: &Value, op: &Value, path: &str) {
    let mut declared = BTreeSet::new();
    for parameter in [item, op]
        .into_iter()
        .filter_map(|node| node["parameters"].as_array())
        .flatten()
    {
        if parameter["in"] == "path" {
            assert_eq!(parameter["required"], true, "path parameter at {path}");
            declared.insert(parameter["name"].as_str().expect("parameter name"));
        }
    }

    let variables = path
        .split('/')
        .filter_map(|part| part.strip_prefix('{')?.strip_suffix('}'))
        .collect::<BTreeSet<_>>();
    assert_eq!(declared, variables, "template parameters at {path}");
}
