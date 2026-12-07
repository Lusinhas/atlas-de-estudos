use serde_json::{Value, json};

use super::validator;

use crate::host::{Site, json_body};

pub(super) fn verify(site: &Site, doc: &Value) {
    let mut mismatches = Vec::new();
    for (path, template, status) in [
        ("/api/health", "/api/health", 200),
        ("/api/sections", "/api/sections", 200),
        ("/api/catalog", "/api/catalog", 200),
        ("/api/dashboard", "/api/dashboard", 200),
        ("/api/institutions", "/api/institutions", 200),
        ("/api/lessons", "/api/lessons", 200),
        ("/api/strategies", "/api/strategies", 200),
        ("/api/models", "/api/models", 200),
        ("/api/repertoires", "/api/repertoires", 200),
        ("/api/offline", "/api/offline", 200),
        ("/api/training", "/api/training", 200),
        ("/api/courses/matematica", "/api/courses/{slug}", 200),
        ("/api/reviews", "/api/reviews", 200),
        ("/api/simulations", "/api/simulations", 200),
        ("/api/questions?page=1&pageSize=1", "/api/questions", 200),
        ("/api/questions?pageSize=101", "/api/questions", 400),
        ("/api/questions/absent", "/api/questions/{id}", 404),
        (
            "/api/lessons/matematica/unidades",
            "/api/lessons/{course}/{slug}",
            200,
        ),
        ("/api/exams", "/api/exams", 200),
        ("/api/essays/espaco", "/api/essays/{id}", 200),
    ] {
        let response = site.get(path, &[]);
        assert_eq!(response.status(), status, "{path}");
        assert_eq!(
            response.headers()["content-type"],
            "application/json",
            "{path}"
        );
        let schema = &doc["paths"][template]["get"]["responses"][status.to_string()]["content"]
            ["application/json"]["schema"];
        let data = json_body(response);
        let validator = validator(doc, schema);
        for error in validator.iter_errors(&data) {
            mismatches.push(format!("{path} at {}: {error}", error.instance_path()));
        }
    }

    assert!(mismatches.is_empty(), "{}", mismatches.join("\n"));
    pagination(doc);
    catalog_pages(site);
}

fn pagination(doc: &Value) {
    let list = doc["paths"]["/api/questions"]["get"]["parameters"]
        .as_array()
        .unwrap();
    let size = list
        .iter()
        .find(|p| p["name"] == "pageSize" && p["in"] == "query")
        .unwrap();
    let validate = validator(doc, &size["schema"]);

    assert!(validate.is_valid(&json!(1)));
    assert!(validate.is_valid(&json!(100)));
    assert!(!validate.is_valid(&json!(0)));
    assert!(!validate.is_valid(&json!(101)));
}

fn catalog_pages(site: &Site) {
    let question = json_body(site.get("/api/questions?page=2&pageSize=1", &[]));
    assert_eq!(question["items"], json!([]));
    assert_eq!(question["total"], 1);
    assert_eq!(question["page"], 2);

    let exams = json_body(site.get("/api/exams?pageSize=1", &[]));
    assert_eq!(exams["items"][0]["questionCount"], 1);
    let query = "/api/essays?institutions=banca-local&years=2026";
    let essays = json_body(site.get(query, &[]));
    assert_eq!(essays["total"], 1);
    assert_eq!(essays["items"][0]["id"], "espaco");
    assert!(essays["items"][0].get("_institution").is_none());

    for query in [
        "/api/essays?institutions=missing&years=2026",
        "/api/essays?years=02026",
    ] {
        assert_eq!(json_body(site.get(query, &[]))["total"], 0);
    }

    let library = json_body(site.get("/api/essay-library", &[]));
    let counts = json!({
        "models": 1,
        "prompts": 1,
        "repertoires": 1
    });
    assert_eq!(library["counts"], counts);
    assert_eq!(library["recentModels"][0]["id"], "trajeto");
    assert_eq!(library["recentRepertoires"][0]["id"], "mapas");
}
