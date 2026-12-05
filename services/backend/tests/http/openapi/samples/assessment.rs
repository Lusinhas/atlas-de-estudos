use serde_json::{Value, json};

use super::validator;
use crate::host::{Site, json_body};

pub(super) fn verify(site: &Site, doc: &Value) {
    let lesson = json_body(site.get("/api/lessons/matematica/unidades", &[]));
    let id = lesson["lesson"]["id"].as_str().expect("lesson identifier");
    let path = format!("/api/assessments/{id}");
    let assessment = site.get(&path, &[]);

    assert_eq!(assessment.status(), 200);
    let assessment = json_body(assessment);
    let answers: Vec<_> = assessment["items"]
        .as_array()
        .unwrap()
        .iter()
        .map(|item| json!({"id":item["id"],"choice":"A"}))
        .collect();
    let valid = json!({"answers": answers, "version": assessment["version"]});
    let invalid = json!({"answers":"A","version":assessment["version"]});
    let grade = &doc["paths"]["/api/assessments/{id}"]["post"];
    let input = validator(
        doc,
        &grade["requestBody"]["content"]["application/json"]["schema"],
    );

    for (payload, expected) in [(valid, 200u16), (invalid, 400)] {
        assert_eq!(input.is_valid(&payload), expected == 200);
        let reply = site.write("POST", &path, &[], payload);
        assert_eq!(reply.status(), expected);
        let schema = &grade["responses"][expected.to_string()]["content"]["application/json"]
            ["schema"];
        validator(doc, schema)
            .validate(&json_body(reply))
            .unwrap_or_else(|e| {
                panic!("assessment {expected} at {}", e.instance_path())
            });
    }
}
