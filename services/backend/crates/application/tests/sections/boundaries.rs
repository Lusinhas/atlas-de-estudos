use serde_json::json;

use super::{Viewers, change, headers, lesson, refused};
use crate::host::{Site, json_body};
use crate::{access, contracts};

const STRATEGY: &str = "/api/strategies/estrategias-de-prova/mapa";

const LESSON: &str = "/api/lessons/matematica/unidades";

const ESSAY: &str = "/api/essays/espaco";

const OWNERS: [(&str, &str, &str); 2] = [
    ("lessons", LESSON, STRATEGY),
    ("training", STRATEGY, LESSON),
];

const CROSSED: [&str; 5] = [
    "/api/strategies/matematica/unidades",
    "/api/strategies/unidades",
    "/api/lessons/estrategias-de-prova/mapa",
    "/api/lessons/mapa",
    "/api/courses/estrategias-de-prova",
];

pub(super) fn shared(site: &Site, viewers: &Viewers) {
    let admin = headers(&viewers.admin);
    let student = viewers.student();
    let assessment = format!("/api/assessments/{}", lesson(site, viewers));

    for path in CROSSED {
        refused(site.get(path, &student), 404, "NOT_FOUND", path);
    }

    for (section, closed, open) in OWNERS {
        change(site, &admin, json!({ (section): false }));
        refused(site.get(closed, &student), 404, "SECTION_HIDDEN", closed);
        available(site, &student, &[&assessment, open]);
        change(site, &admin, json!({ (section): true }));
    }

    change(site, &admin, json!({ "questions": false }));
    simulation(site, &student);
    change(site, &admin, json!({ "questions": true }));
}

pub(super) fn open(site: &Site) {
    let legacy = contracts::login(site);
    let auth = headers(&legacy);
    let accounts = site.settings.student.as_ref().unwrap();
    let staff = access::login(site, &accounts.admin, false);
    let student = format!("atlas_student_session={}", accounts.session);
    let learner = [("cookie", student.as_str())];

    change(site, &auth, json!({ "writing": false }));

    for (viewer, label) in [(&[][..], "visitor"), (&learner[..], "student")] {
        refused(site.get(ESSAY, viewer), 404, "SECTION_HIDDEN", label);
    }

    available(site, &[("cookie", &staff)], &[ESSAY]);
    let public = json_body(site.get("/api/sections", &[]));

    assert_eq!(public["visible"]["writing"], false);
    change(site, &auth, json!({ "writing": true }));
    available(site, &[], &[ESSAY]);
}

fn available(site: &Site, auth: &[(&str, &str)], paths: &[&str]) {
    for path in paths {
        assert_eq!(site.get(path, auth).status(), 200, "{path}");
    }
}

fn simulation(site: &Site, student: &[(&str, &str)]) {
    let draw = site.get("/api/simulations?count=1", student);

    assert_eq!(draw.status(), 200);

    for item in json_body(draw)["items"].as_array().expect("drawn items") {
        let id = item["id"].as_str().expect("question id");

        available(site, student, &[&format!("/api/simulations/{id}")]);
    }
}
