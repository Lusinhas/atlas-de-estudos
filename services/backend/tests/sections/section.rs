use serde_json::{Value, json};

use super::super::section::{
    Section::{self, Exams, Lessons, Questions, Simulations, Training, Writing},
    changes, owners, summarizes,
};

#[test]
fn public_reads_belong_to_their_sections() {
    for (path, expected) in [
        ("/api/lessons", &[Lessons][..]),
        ("/api/lessons/matematica/unidades", &[Lessons]),
        ("/api/courses/matematica", &[Lessons]),
        ("/api/offline/aula", &[Lessons]),
        ("/api/questions/questao", &[Questions]),
        ("/api/exams", &[Exams]),
        ("/api/simulations/questao", &[Simulations]),
        ("/api/essays/espaco", &[Writing]),
        ("/api/models", &[Writing]),
        ("/api/repertoires/mapas", &[Writing]),
        ("/api/essay-library", &[Writing]),
        ("/api/strategies/estrategias-de-prova/mapa", &[Training]),
        ("/api/training/trilha", &[Training]),
        ("/api/surprise-training/matematica", &[Training]),
        ("/api/assessments/aula", &[Lessons, Training]),
    ] {
        assert_eq!(owners(path), expected, "{path}");
    }
}

#[test]
fn shared_private_and_unknown_paths_stay_outside_the_guard() {
    for path in [
        "/api/health",
        "/api/sections",
        "/api/institutions",
        "/api/reviews",
        "/api/assets/medidas/escala.svg",
        "/api/openapi.json",
        "/api/admin/sections",
        "/api/student/session",
        "/api/questionsx",
        "/questoes",
    ] {
        assert!(owners(path).is_empty() && !summarizes(path), "{path}");
    }

    for path in ["/api/search", "/api/catalog", "/api/dashboard"] {
        assert!(owners(path).is_empty() && summarizes(path), "{path}");
    }
}

#[test]
fn partial_changes_name_known_sections_with_booleans() {
    let body = json!({
        "sections": {
            "questions": false,
            "writing": true
        }
    });

    assert_eq!(
        changes(&body).unwrap(),
        [(Questions, false), (Writing, true)]
    );
}

#[test]
fn every_stable_key_is_accepted() {
    for section in Section::ALL {
        let body = json!({ "sections": { (section.key()): false } });

        assert_eq!(changes(&body).unwrap(), [(section, false)]);
    }
}

#[test]
fn unknown_keys_and_malformed_bodies_are_refused() {
    for body in [
        json!({ "sections": { "questions": false, "home": false } }),
        json!({ "sections": { "questions": "false" } }),
        json!({ "sections": { "questions": null } }),
        json!({ "sections": { "Questions": false } }),
        json!({ "sections": {} }),
        json!({ "sections": ["questions"] }),
        json!({ "sections": { "questions": false }, "extra": true }),
        json!({ "questions": false }),
        json!([]),
        Value::Null,
    ] {
        let failure = changes(&body).unwrap_err();

        assert_eq!((failure.0, failure.1), (400, "INVALID_INPUT"), "{body}");
    }
}
