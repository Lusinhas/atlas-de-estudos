use serde_json::{Value, json};

use super::validator;
use crate::host::{Site, json_body};

pub(super) fn verify(site: &Site, doc: &Value) {
    for (path, template) in [
        ("/api/exams?sort=oldest", "/api/exams"),
        ("/api/essays", "/api/essays"),
        ("/api/essays?sort=oldest", "/api/essays"),
        ("/api/models?sort=oldest", "/api/models"),
        ("/api/strategies", "/api/strategies"),
    ] {
        conforming(site, doc, path, template);
    }

    facets(site);
    minutes(site);
    sorting(doc);
}

fn conforming(site: &Site, doc: &Value, path: &str, template: &str) {
    let response = site.get(path, &[]);

    assert_eq!(response.status(), 200, "{path}");
    let reply = &doc["paths"][template]["get"]["responses"]["200"];
    let schema = &reply["content"]["application/json"]["schema"];
    let data = json_body(response);
    let errors: Vec<_> = validator(doc, schema)
        .iter_errors(&data)
        .map(|error| format!("{path} at {}: {error}", error.instance_path()))
        .collect();

    assert!(errors.is_empty(), "{}", errors.join("\n"));
}

fn facets(site: &Site) {
    let board = json!({
        "slug": "banca-local",
        "name": "Banca de integração",
        "shortName": "BL",
        "count": 1
    });
    let years = json!([{"year": 2026, "count": 1}]);
    let read = |path: &str| json_body(site.get(path, &[]))["facets"].clone();

    assert_eq!(
        read("/api/exams?years=1999"),
        json!({
            "institutions": [board],
            "years": years,
            "phases": [],
            "kinds": [{"kind": "vestibular", "count": 1}]
        })
    );
    assert_eq!(
        read("/api/essays"),
        json!({"institutions": [board], "years": years})
    );
    assert_eq!(
        read("/api/models"),
        json!({
            "boards": [{"value": "BL", "count": 1}],
            "institutions": [],
            "years": years
        })
    );
    assert!(
        json_body(site.get("/api/repertoires", &[]))
            .get("facets")
            .is_none()
    );
}

fn minutes(site: &Site) {
    let course = json_body(site.get("/api/courses/matematica", &[]));
    let lessons = json_body(site.get("/api/lessons", &[]));
    let strategies = json_body(site.get("/api/strategies", &[]));

    assert_eq!(course["course"]["readingMinutes"], 4);
    assert_eq!(lessons["facets"]["courses"][0]["readingMinutes"], 4);
    assert_eq!(strategies["facets"]["courses"][0]["readingMinutes"], 0);
}

fn sorting(doc: &Value) {
    for path in ["/api/exams", "/api/essays", "/api/models"] {
        let parameters = doc["paths"][path]["get"]["parameters"].as_array().unwrap();
        let sort = parameters
            .iter()
            .find(|item| item["name"] == "sort")
            .unwrap();

        assert_eq!(
            sort["schema"]["enum"],
            json!(["newest", "oldest"]),
            "{path}"
        );
    }
}
