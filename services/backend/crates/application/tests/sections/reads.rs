use serde_json::{Value, json};

use super::{Viewers, change, cookie, headers, lesson, refused, summary};
use crate::host::{Site, json_body};

const READS: [&str; 16] = [
    "/api/lessons",
    "/api/lessons/matematica/unidades",
    "/api/courses/matematica",
    "/api/offline",
    "/api/questions",
    "/api/exams",
    "/api/simulations",
    "/api/essays",
    "/api/essays/espaco",
    "/api/models",
    "/api/repertoires",
    "/api/essay-library",
    "/api/training",
    "/api/strategies",
    "/api/strategies/estrategias-de-prova/mapa",
    "/api/surprise-training/matematica",
];

const SHARED: [&str; 6] = [
    "/api/health",
    "/api/sections",
    "/api/institutions",
    "/api/reviews",
    "/api/catalog",
    "/api/dashboard",
];

pub(super) fn questions(site: &Site, viewers: &Viewers) {
    let admin = headers(&viewers.admin);
    let student = viewers.student();
    let detail = format!("/api/questions/{}", site.settings.question);
    let listing = change(site, &admin, json!({ "questions": false }));
    let public = json_body(site.get("/api/sections", &[]));

    assert_eq!(listing["sections"][1]["visible"], false);
    assert_eq!(public["visible"]["questions"], false);

    for path in ["/api/questions", detail.as_str()] {
        refused(site.get(path, &student), 404, "SECTION_HIDDEN", path);
        staff(site, viewers, path);
    }

    summary::counts(site, viewers, 0);
    change(site, &admin, json!({ "questions": true }));
    assert_eq!(site.get(&detail, &student).status(), 200);
    summary::counts(site, viewers, 1);
}

pub(super) fn everything(site: &Site, viewers: &Viewers) {
    let admin = headers(&viewers.admin);
    let student = viewers.student();
    let assessment = format!("/api/assessments/{}", lesson(site, viewers));
    let grading = json!({ "answers": [] });

    change(site, &admin, flags(false));

    for path in READS.into_iter().chain([assessment.as_str()]) {
        refused(site.get(path, &student), 404, "SECTION_HIDDEN", path);
        staff(site, viewers, path);
    }

    let attempt = site.write("POST", "/api/simulations", &student, grading);

    refused(attempt, 404, "SECTION_HIDDEN", "simulation grading");
    shared(site, &student);
    summary::empty(site, viewers);
    change(site, &admin, flags(true));
}

fn staff(site: &Site, viewers: &Viewers, path: &str) {
    for session in [&viewers.admin, &viewers.editor] {
        assert_eq!(site.get(path, &cookie(session)).status(), 200, "{path}");
    }
}

fn shared(site: &Site, student: &[(&str, &str)]) {
    for path in SHARED {
        assert_eq!(site.get(path, student).status(), 200, "{path}");
    }
}

fn flags(visible: bool) -> Value {
    json!({
        "lessons": visible,
        "questions": visible,
        "exams": visible,
        "simulations": visible,
        "writing": visible,
        "training": visible
    })
}
