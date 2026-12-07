use serde_json::json;

use super::{Viewers, cookie};
use crate::host::{Site, json_body};

const TERMS: [(&str, &str); 4] = [
    ("vinte", "questions"),
    ("unidades", "lessons"),
    ("mapa", "strategies"),
    ("mobilidade", "essays"),
];

const HIGHLIGHTS: [&str; 5] = [
    "recentEssays",
    "recentLessons",
    "recentQuestions",
    "upcomingExams",
    "trainingTracks",
];

pub(super) fn counts(site: &Site, viewers: &Viewers, student: usize) {
    let learner = viewers.student();
    let editor = cookie(&viewers.editor);

    for (auth, expected) in [(&learner[..], student), (&editor[..], 1)] {
        let catalog = json_body(site.get("/api/catalog", auth));

        assert_eq!(found(site, auth, "vinte", "questions"), expected);
        assert_eq!(catalog["totals"]["questions"], expected);
    }
}

pub(super) fn empty(site: &Site, viewers: &Viewers) {
    let student = viewers.student();
    let editor = cookie(&viewers.editor);

    for (term, kind) in TERMS {
        assert_eq!(found(site, &student, term, kind), 0, "{kind}");
        assert_eq!(found(site, &editor, term, kind), 1, "{kind}");
    }

    dashboard(site, &student);
}

fn dashboard(site: &Site, student: &[(&str, &str)]) {
    let board = json_body(site.get("/api/dashboard", student));
    let plan =
        json!({"essay": null, "lesson": null, "questions": [], "training": null});

    for key in ["questions", "exams", "lessons", "essays", "trainingTracks"] {
        assert_eq!(board["counts"][key], 0, "{key}");
    }

    for key in HIGHLIGHTS {
        assert_eq!(board[key], json!([]), "{key}");
    }

    assert_eq!(board["counts"]["institutions"], 1);
    assert_eq!(board["dailyPlan"], plan);
}

fn found(site: &Site, auth: &[(&str, &str)], term: &str, kind: &str) -> usize {
    let results = json_body(site.get(&format!("/api/search?search={term}"), auth));

    results[kind].as_array().map_or(usize::MAX, Vec::len)
}
