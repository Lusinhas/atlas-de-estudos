use serde_json::{Value, json};

use crate::{
    contracts::Session,
    host::{Response, Site, json_body},
};

const READER: &str = "/api/lessons/matematica/unidades";

pub(super) fn verify(site: &Site, admin: &Session, editor: &Session) {
    let auth = super::headers(editor);
    let lesson = json_body(site.get(READER, &auth));
    let id = lesson["lesson"]["id"].as_str().unwrap().to_owned();
    let path = format!("/api/admin/lessons/{id}");
    let stored = json_body(site.get(&path, &auth));

    assert_eq!(stored["check"]["choices"][0], choice("A", "15 m"));
    assert_eq!(lesson["study"]["check"], stored["check"]);
    refused(site, &path);

    let before = audits(site, admin, &id);
    let saved = edit(site, &auth, &path, &stored);

    remove(site, &auth, &path, &saved);
    assert_eq!(audits(site, admin, &id), before + 2);
    create(site, &auth);
}

fn choice(letter: &str, content: &str) -> Value {
    json!({
        "letter": letter,
        "content": content
    })
}

fn check() -> Value {
    json!({
        "prompt": "Qual escala transforma 2 cm do desenho em 10 m?",
        "choices": [choice("A", "1:50"), choice("B", "1:500"), choice("C", "1:5.000")],
        "answer": "B",
        "explanation": "10 m são 1.000 cm, e 1.000 dividido por 2 dá 500."
    })
}

fn refused(site: &Site, path: &str) {
    let student = site.settings.student.as_ref().unwrap();
    let cookie = format!("atlas_student_session={}", student.session);
    let visitor: &[(&str, &str)] = &[];
    let enrolled = [("cookie", cookie.as_str())];
    let body = json!({"check": null});

    for (headers, status) in [(visitor, 401), (&enrolled[..], 403)] {
        assert_eq!(site.get(path, headers).status(), status);
        assert_eq!(site.write("PUT", path, headers, &body).status(), status);
    }
}

fn edit(site: &Site, auth: &[(&str, &str)], path: &str, stored: &Value) -> Value {
    let mut wrong = check();

    wrong["answer"] = json!("D");
    let body = json!({"revision": stored["revision"], "check": wrong});
    let refusal = site.write("PUT", path, auth, &body);

    assert_eq!(code(refusal), (400, json!("INVALID_INPUT")));
    assert_eq!(
        json_body(site.get(path, auth))["revision"],
        stored["revision"]
    );

    let body = json!({"revision": stored["revision"], "check": check()});
    let saved = json_body(site.write("PUT", path, auth, &body));
    let study = json_body(site.get(READER, auth))["study"].clone();

    assert_eq!(saved["check"], check());
    assert_eq!(study["check"], check());
    assert!(study["examples"].is_array());
    saved
}

fn remove(site: &Site, auth: &[(&str, &str)], path: &str, saved: &Value) {
    let body = json!({"revision": saved["revision"], "check": null});
    let removed = json_body(site.write("PUT", path, auth, &body));
    let study = json_body(site.get(READER, auth))["study"].clone();

    assert!(removed["check"].is_null());
    assert!(study.get("check").is_none());
    assert!(study["examples"].is_array());
}

fn create(site: &Site, auth: &[(&str, &str)]) {
    let body = json!({
        "moduleId": "unidade",
        "slug": "escala-rapida",
        "title": "Escala rápida",
        "content": [],
        "publishedAt": "2026-01-12T10:00:00Z",
        "check": check()
    });
    let created = site.write("POST", "/api/admin/lessons", auth, &body);

    assert_eq!(created.status(), 201);
    let id = json_body(created)["id"].as_str().unwrap().to_owned();
    let lesson = json_body(site.get(&format!("/api/lessons/{id}"), auth));

    assert_eq!(lesson["study"]["check"], check());
}

fn audits(site: &Site, admin: &Session, id: &str) -> u64 {
    let path = format!("/api/admin/audit?search={id}&pageSize=100");
    let page = json_body(site.get(&path, &super::headers(admin)));

    page["total"].as_u64().unwrap()
}

fn code(response: Response) -> (u16, Value) {
    let status = response.status().as_u16();

    (status, json_body(response)["error"]["code"].clone())
}
