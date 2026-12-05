use serde_json::json;

use super::session::Session;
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
    course_image(site);
    filters(site);
    exam_search(site);
}

pub fn unpublished_subject(site: &Site, session: &Session) {
    let resource = format!("/api/admin/questions/{}", site.settings.question);
    let headers = [
        ("cookie", session.cookies.as_str()),
        ("x-csrf-token", session.csrf.as_str()),
    ];
    let record = json_body(site.get(&resource, &headers));
    let review = json!({ "revision": record["revision"], "verified": false });

    assert_eq!(site.write("PUT", &resource, &headers, review).status(), 200);
    let catalog = json_body(site.get("/api/catalog", &[]));

    assert_eq!(catalog["totals"]["questions"], 0);
    assert_eq!(catalog["subjects"][0]["slug"], "matematica");
    assert_eq!(catalog["subjects"][0]["questionCount"], 0);
}

fn course_image(site: &Site) {
    let mut media = site.get("/art/courses/matematica.webp", &[]);

    assert_eq!(media.status(), 200);
    let format = media.headers()["content-type"].to_str().unwrap();

    assert_eq!(format.split(';').next(), Some("image/webp"));
    let bytes = media.body_mut().read_to_vec().unwrap();

    assert_eq!(bytes.get(..4), Some(b"RIFF".as_slice()));
    assert_eq!(bytes.get(8..12), Some(b"WEBP".as_slice()));
}

fn filters(site: &Site) {
    let listing = json_body(site.get("/api/questions?pageSize=1", &[]));
    let facets = &listing["facets"];
    let catalog = json_body(site.get("/api/catalog", &[]));

    assert_eq!(facets["years"][0]["year"], 2026);
    assert_eq!(facets["years"], catalog["years"]);
    assert_eq!(facets["subjects"][0]["slug"], "matematica");
    assert_eq!(facets["institutions"][0]["shortName"], "BL");
    assert_eq!(facets["areas"][0]["count"], catalog["totals"]["questions"]);
    assert_eq!(facets["phases"], json!([]));
}

fn exam_search(site: &Site) {
    let listed =
        json_body(site.get("/api/exams?institutions=banca-local&years=2026", &[]));
    let searched = json_body(site.get("/api/exams?search=2026%20BL", &[]));

    assert_eq!(listed["total"], 1);
    assert_eq!(searched, listed);
}
