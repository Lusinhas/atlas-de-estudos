use serde_json::json;

use super::listings::{exam_search, filters, public_lesson_and_media};
use crate::host::{Site, json_body};

pub fn catalog(site: &Site) {
    assert_eq!(site.get("/api/health", &[]).status(), 200);
    let question = &site.settings.question;
    let detail = site.get(&format!("/api/questions/{question}"), &[]);

    assert_eq!(detail.status(), 200);
    let detail = json_body(detail);
    let prompt = detail["statement"][0]["text"]
        .as_str()
        .expect("question text");

    assert_eq!(prompt, "Qual é a razão entre vinte e dez?");
    assert_eq!(
        detail["metadata"],
        json!({
            "transcription": {"status":"verified"},
            "solutionReading": {"provider":"Acervo","page":2},
            "hints": ["Identifique os dois valores.", "Divida vinte por dez."]
        })
    );
    assert_eq!(detail["hints"], detail["metadata"]["hints"]);

    let exam = detail["exam"]["id"].as_str().expect("exam identifier");
    let exam = json_body(site.get(&format!("/api/exams/{exam}"), &[]));
    assert_eq!(exam["exam"]["metadata"], json!({"totalOriginal":1}));

    let mut page = site.get(&format!("/questoes/{question}"), &[]);

    assert_eq!(page.status(), 200);
    assert!(
        page.headers()["content-type"]
            .to_str()
            .unwrap()
            .contains("text/html")
    );
    let html = page.body_mut().read_to_string().unwrap();

    assert!(
        html.contains(&format!(">{prompt}<")),
        "missing visible question text"
    );

    let missing = site.get("/caminho-que-nao-existe", &[]);

    assert_eq!(missing.status(), 404);
    filters(site);
    exam_search(site);
    public_lesson_and_media(site);
}
