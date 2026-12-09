use serde_json::{Value, json};

use super::icons::COURSE;
use crate::curriculum::{item, merged};
use crate::host::{Site, json_body};

pub(super) fn save(site: &Site, auth: &[(&str, &str)], change: Value) {
    let revision = json!({"revision": item(site, auth, COURSE)["revision"]});
    let saved = site.write("PUT", COURSE, auth, merged(revision, &change));

    assert_eq!(saved.status(), 200);
}

pub(super) fn read(site: &Site, doc: &Value, path: &str, template: &str) -> Value {
    let response = site.get(path, &[]);

    assert_eq!(response.status(), 200, "{path}");
    let data = json_body(response);
    let content = &doc["paths"][template]["get"]["responses"]["200"]["content"];
    let scoped = json!({
        "components": doc["components"],
        "allOf": [content["application/json"]["schema"]]
    });
    let validator = jsonschema::draft202012::new(&scoped).expect("compile schema");
    let errors = validator
        .iter_errors(&data)
        .map(|error| format!("{} {error}", error.instance_path()))
        .collect::<Vec<_>>();

    assert!(errors.is_empty(), "{path}: {}", errors.join("\n"));
    data
}
