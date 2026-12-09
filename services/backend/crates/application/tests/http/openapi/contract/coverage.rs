use std::collections::BTreeSet;

use serde_json::Value;

use crate::host::Site;

pub(super) fn compare(site: &Site, document: &Value) {
    let paths = document["paths"].as_object().expect("OpenAPI paths");
    let documented: BTreeSet<_> = paths.keys().cloned().collect();
    assert_eq!(
        documented,
        super::paths::published(),
        "published API path inventory"
    );

    for (path, operations) in paths {
        let url = concrete(path);
        let response = site.options(&url);
        assert_eq!(response.status(), 405, "OPTIONS {url}");

        let allow: BTreeSet<_> = response.headers()["allow"]
            .to_str()
            .expect("Allow header")
            .split(',')
            .map(|method| method.trim().to_ascii_lowercase())
            .collect();
        let mut methods: BTreeSet<_> = operations
            .as_object()
            .expect("path item")
            .keys()
            .filter(|key| is_method(key))
            .cloned()
            .collect();
        let allowed = match path.as_str() {
            "/api/assets/{key}" => BTreeSet::from(["get", "head"]),
            "/api/assessments/{id}" | "/api/simulations" => {
                BTreeSet::from(["get", "post"])
            }
            _ => BTreeSet::from(["get"]),
        };
        assert_eq!(
            methods.iter().map(String::as_str).collect::<BTreeSet<_>>(),
            allowed,
            "allowlisted public operations at {path}"
        );
        if methods.contains("get") {
            methods.insert("head".into());
        }
        assert_eq!(methods, allow, "Axum methods at {path}");
    }
}

pub(super) fn is_method(key: &str) -> bool {
    matches!(
        key,
        "get" | "post" | "put" | "delete" | "patch" | "head" | "options" | "trace"
    )
}

fn concrete(path: &str) -> String {
    let key = if path.starts_with("/api/assets/") {
        "probe/a.png"
    } else {
        "probe.png"
    };

    path.split('/')
        .map(|part| match part {
            "{key}" => key,
            variable if variable.starts_with('{') => "probe",
            fixed => fixed,
        })
        .collect::<Vec<_>>()
        .join("/")
}

pub(super) fn security(doc: &Value, op: &Value, path: &str) {
    let policy = op.get("security").unwrap_or(&doc["security"]);
    let open = [
        "/api/health",
        "/api/sections",
        "/api/site",
        "/api/site/icon/{key}",
    ];

    if open.contains(&path) {
        assert!(
            policy.is_null() || policy == &serde_json::json!([]),
            "{path}"
        );
        return;
    }

    let alternatives = policy.as_array().expect("access policy");
    assert_eq!(alternatives.len(), 2, "{path}");
    assert!(alternatives.contains(&serde_json::json!({"studentSession":[]})));
    assert!(alternatives.contains(&serde_json::json!({})));
    let cookie = &doc["components"]["securitySchemes"]["studentSession"];

    assert_eq!(cookie["type"], "apiKey");
    assert_eq!(cookie["in"], "cookie");
    assert_eq!(cookie["name"], "atlas_student_session");
}
