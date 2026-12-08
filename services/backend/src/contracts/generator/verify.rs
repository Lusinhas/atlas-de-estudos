use std::collections::BTreeSet;

use serde_json::Value;

pub(super) fn operations(spec: &Value) {
    let paths = spec["paths"].as_object().expect("path map");
    for (path, item) in paths {
        let domain = path
            .strip_prefix("/api/")
            .and_then(|part| part.split('/').next());
        assert!(
            matches!(
                domain,
                Some(
                    "assessments"
                        | "assets"
                        | "catalog"
                        | "courses"
                        | "dashboard"
                        | "essay-library"
                        | "essays"
                        | "exams"
                        | "health"
                        | "institutions"
                        | "lessons"
                        | "models"
                        | "offline"
                        | "openapi.json"
                        | "questions"
                        | "repertoires"
                        | "reviews"
                        | "search"
                        | "sections"
                        | "simulations"
                        | "site"
                        | "strategies"
                        | "surprise-training"
                        | "training"
                )
            ),
            "path outside the public catalog: {path}"
        );

        for method in item.as_object().expect("path item").keys() {
            let allowed = match method.as_str() {
                "get" => true,
                "head" => path == "/api/assets/{key}",
                "post" => matches!(
                    path.as_str(),
                    "/api/assessments/{id}" | "/api/simulations"
                ),
                _ => false,
            };
            assert!(
                allowed,
                "operation outside the public catalog: {method} {path}"
            );
        }
    }
}

pub(super) fn schemas(spec: &Value) {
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
