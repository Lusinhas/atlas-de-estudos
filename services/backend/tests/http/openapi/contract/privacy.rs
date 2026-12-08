use std::collections::BTreeSet;

use serde_json::Value;

pub(super) fn components(doc: &Value) {
    let components = &doc["components"];
    let declared: BTreeSet<_> = components
        .as_object()
        .unwrap()
        .iter()
        .flat_map(|(group, members)| {
            members
                .as_object()
                .unwrap()
                .keys()
                .map(move |key| format!("/components/{group}/{key}"))
        })
        .collect();

    let mut used = BTreeSet::new();
    inspect(
        doc,
        &serde_json::json!({"paths":doc["paths"],"security":doc["security"]}),
        &mut used,
    );
    assert_eq!(declared, used, "components unrelated to the published API");

    let raw = doc.to_string();
    for private in [
        "/api/admin",
        "/api/vault",
        "/api/notebook",
        "/api/sync",
        "/api/student",
        "atlas_admin_session",
        "csrfToken",
        "passwordHash",
        "sourcePath",
        "objectKey",
        "CLOUDFLARE_",
        "ATLAS_D1_ID",
    ] {
        assert!(
            !raw.contains(private),
            "internal detail in public OpenAPI: {private}"
        );
    }
}

fn inspect(doc: &Value, node: &Value, used: &mut BTreeSet<String>) {
    if let Some(target) = node["$ref"].as_str().and_then(|p| p.strip_prefix('#')) {
        let key = target.split('/').take(4).collect::<Vec<_>>().join("/");
        visit(doc, key, used);
    }

    if let Some(security) = node.get("security").and_then(Value::as_array) {
        for name in security
            .iter()
            .flat_map(|item| item.as_object().unwrap().keys())
        {
            assert_eq!(name, "studentSession", "private security scheme");
            visit(doc, format!("/components/securitySchemes/{name}"), used);
        }
    }

    match node {
        Value::Array(items) => items.iter().for_each(|item| inspect(doc, item, used)),
        Value::Object(items) => {
            items.values().for_each(|item| inspect(doc, item, used))
        }
        _ => {}
    }
}

fn visit(doc: &Value, key: String, used: &mut BTreeSet<String>) {
    if used.insert(key.clone()) {
        inspect(
            doc,
            doc.pointer(&key)
                .unwrap_or_else(|| panic!("unresolved {key}")),
            used,
        );
    }
}
