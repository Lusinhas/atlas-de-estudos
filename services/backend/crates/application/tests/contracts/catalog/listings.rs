use serde_json::json;

use crate::host::{Site, json_body};

pub(super) fn filters(site: &Site) {
    let listing = json_body(site.get("/api/questions?pageSize=1", &[]));
    let facets = &listing["facets"];
    let catalog = json_body(site.get("/api/catalog", &[]));

    assert_eq!(facets["years"][0]["year"], 2026);
    assert_eq!(facets["years"], catalog["years"]);
    assert_eq!(facets["subjects"][0]["slug"], "matematica");
    assert_eq!(facets["institutions"][0]["shortName"], "BL");
    assert_eq!(facets["areas"][0]["count"], catalog["totals"]["questions"]);
    assert_eq!(facets["areas"][0]["name"], "Matemática");
    assert_eq!(facets["subjects"][0]["category"]["name"], "Matemática");
    assert_eq!(facets["phases"], json!([]));
}

pub(super) fn exam_search(site: &Site) {
    let listed =
        json_body(site.get("/api/exams?institutions=banca-local&years=2026", &[]));
    let searched = json_body(site.get("/api/exams?search=2026%20BL", &[]));

    assert_eq!(listed["total"], 1);
    assert_eq!(searched, listed);
}

pub(super) fn public_lesson_and_media(site: &Site) {
    let lesson = json_body(site.get("/api/lessons/matematica/unidades", &[]));

    assert_eq!(lesson["lesson"]["title"], "Unidades do desenho");
    assert!(
        lesson["study"]["examples"]
            .as_array()
            .is_some_and(|v| !v.is_empty())
    );
    assert!(lesson["study"].get("assessment").is_none());
    assert!(lesson["study"].get("editorialComment").is_none());

    let essay = json_body(site.get("/api/essays/espaco", &[]));
    let asset = &essay["assets"][0];

    assert_eq!(asset["id"], "escala");
    assert_eq!(asset["alt"], "Escala");
    assert!(asset.get("sourcePath").is_none());
}
