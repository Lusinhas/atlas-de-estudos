use serde_json::json;

use crate::contracts::Session;
use crate::host::{Site, json_body};

pub fn unpublished_subject(site: &Site, session: &Session) {
    let resource = format!("/api/admin/questions/{}", site.settings.question);
    let headers = [
        ("cookie", session.cookies.as_str()),
        ("x-csrf-token", session.csrf.as_str()),
    ];
    let record = json_body(site.get(&resource, &headers));
    assert_eq!(
        record["metadata"]["editorialComment"],
        "Nota de revisão da questão"
    );

    let review = json!({ "revision": record["revision"], "verified": false });

    assert_eq!(site.write("PUT", &resource, &headers, review).status(), 200);
    let catalog = json_body(site.get("/api/catalog", &[]));

    assert_eq!(catalog["totals"]["questions"], 0);
    assert_eq!(catalog["subjects"][0]["slug"], "matematica");
    assert_eq!(catalog["subjects"][0]["questionCount"], 0);

    let listing = json_body(site.get("/api/admin/questions?search=vinte", &headers));
    let question = &listing["items"][0];
    assert_eq!(question["id"], site.settings.question);
    assert_eq!(question["institutionSlug"], "banca-local");
    assert_eq!(question["examYear"], 2026);
    assert_eq!(
        question["statementPreview"],
        "Qual é a razão entre vinte e dez?"
    );

    let first = json_body(site.get("/api/admin/lessons?pageSize=1", &headers));
    let lesson = &first["items"][0];
    assert_eq!(lesson["title"], "Unidades do desenho");
    assert_eq!(lesson["courseTitle"], "Matemática");
    assert_eq!(lesson["moduleTitle"], "Medidas e escalas");
    let second = json_body(site.get("/api/admin/lessons?pageSize=1&page=2", &headers));
    assert_eq!(second["items"][0]["title"], "Interpretar um mapa");
}
