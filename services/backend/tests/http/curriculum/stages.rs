use serde_json::{Value, json};

use super::refused;
use crate::host::{Site, json_body};

const PATH: &str = "/api/admin/modules";

pub(super) fn verify(site: &Site, auth: &[(&str, &str)], course: &str) {
    let body = json!({"courseId": course, "slug": "reacoes", "title": "Reações"});
    let created = site.write("POST", PATH, auth, body);

    assert_eq!(created.status(), 201);
    let stage = json_body(created)["item"].clone();

    assert_eq!(stage["courseId"], course);
    assert_eq!(stage["description"], "");

    let shared = invalid(site, auth, course);
    let lesson = attach(site, auth, &stage);
    refusals(site, auth, course);
    listing(site, auth);

    for path in [
        format!("{PATH}/{shared}"),
        format!("/api/admin/lessons/{lesson}"),
        format!("{PATH}/{}", stage["id"].as_str().unwrap()),
        format!("/api/admin/courses/{course}"),
    ] {
        assert_eq!(site.write("DELETE", &path, auth, json!({})).status(), 200);
    }
}

fn invalid(site: &Site, auth: &[(&str, &str)], course: &str) -> String {
    let repeated = json!({"courseId": course, "slug": "reacoes", "title": "Outra"});
    let orphan = json!({"courseId": "inexistente", "slug": "solta", "title": "Solta"});
    let elsewhere = json!({"courseId": "curso", "slug": "reacoes", "title": "Reações"});
    let taken = "Esta disciplina já tem uma etapa com este identificador.";
    let unknown = "Escolha uma disciplina cadastrada.";

    refused(site.write("POST", PATH, auth, repeated), 400, taken);
    refused(site.write("POST", PATH, auth, orphan), 400, unknown);

    let shared = site.write("POST", PATH, auth, elsewhere);

    assert_eq!(shared.status(), 201);
    json_body(shared)["id"].as_str().unwrap().to_owned()
}

fn attach(site: &Site, auth: &[(&str, &str)], stage: &Value) -> String {
    let body = json!({
        "moduleId": stage["id"],
        "slug": "equilibrio-quimico",
        "title": "Equilíbrio químico",
        "content": [{"type": "paragraph", "text": "Compare as velocidades."}]
    });
    let lesson = site.write("POST", "/api/admin/lessons", auth, body);

    assert_eq!(lesson.status(), 201);
    json_body(lesson)["id"].as_str().unwrap().to_owned()
}

fn refusals(site: &Site, auth: &[(&str, &str)], course: &str) {
    let course = format!("/api/admin/courses/{course}");
    let unit = format!("{PATH}/unidade");
    let stages = "Exclua as etapas e os vínculos de aulas antes da disciplina.";
    let lessons = "Mova ou exclua as aulas antes de excluir a etapa.";

    refused(site.write("DELETE", &course, auth, json!({})), 409, stages);
    refused(site.write("DELETE", &unit, auth, json!({})), 409, lessons);
}

fn listing(site: &Site, auth: &[(&str, &str)]) {
    let listing = json_body(site.get(&format!("{PATH}?search=Rea"), auth));
    let mut rows = listing["items"]
        .as_array()
        .unwrap()
        .iter()
        .map(|stage| (stage["courseTitle"].clone(), stage["lessonCount"].clone()))
        .collect::<Vec<_>>();

    rows.sort_by_key(|(title, _)| title.to_string());
    assert_eq!(
        rows,
        [
            (json!("Matemática"), json!(0)),
            (json!("Química"), json!(1)),
        ]
    );
}
