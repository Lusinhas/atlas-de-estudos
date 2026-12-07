use serde_json::{Value, json};

use super::{item, merged};
use crate::host::{Site, json_body};

const COURSE: &str = "/api/admin/courses/curso";
const DETAIL: &str = "/api/courses/{slug}";

pub(super) fn verify(site: &Site, auth: &[(&str, &str)], image: &str) {
    let doc = json_body(site.get("/api/openapi.json", &[]));
    let preset = json!({"kind": "preset", "name": "calculator"});
    let category = json!({"slug": "matematica", "name": "Matemática", "icon": null});

    save(site, auth, json!({"iconPreset": "calculator"}));
    let course = read(site, &doc, "/api/courses/matematica", DETAIL);

    assert_eq!(course["course"]["icon"], preset);
    assert_eq!(course["course"]["category"], category);
    library(site, &doc, &preset);
    summaries(site, &doc, &preset, &category);
    custom(site, auth, &doc, image);
}

fn library(site: &Site, doc: &Value, preset: &Value) {
    let library = read(site, doc, "/api/lessons", "/api/lessons");
    let facets = &library["facets"];
    let courses = facets["courses"].as_array().unwrap();
    let course = courses.iter().find(|c| c["slug"] == "matematica").unwrap();
    let area = json!({
        "area": "matematica",
        "value": "matematica",
        "slug": "matematica",
        "name": "Matemática",
        "icon": null,
        "count": 1
    });

    assert_eq!(&course["icon"], preset);
    assert_eq!(facets["areas"], json!([area]));
}

fn summaries(site: &Site, doc: &Value, preset: &Value, category: &Value) {
    let reading = "/api/lessons/matematica/unidades";
    let lesson = read(site, doc, reading, "/api/lessons/{course}/{slug}");
    let training = read(site, doc, "/api/training", "/api/training");
    let catalog = read(site, doc, "/api/catalog", "/api/catalog");

    assert_eq!(&lesson["lesson"]["course"]["icon"], preset);
    assert_eq!(&lesson["lesson"]["course"]["category"], category);
    assert_eq!(&training["items"][0]["icon"], preset);
    assert_eq!(training["items"][0]["category"], Value::Null);
    assert_eq!(catalog["areas"][0]["name"], "Matemática");
    assert_eq!(&catalog["subjects"][0]["category"], category);
}

fn custom(site: &Site, auth: &[(&str, &str)], doc: &Value, image: &str) {
    save(
        site,
        auth,
        json!({"iconPreset": null, "iconAssetId": image}),
    );
    let course = read(site, doc, "/api/courses/matematica", DETAIL);
    let icon = &course["course"]["icon"];
    let key = icon["key"].as_str().unwrap();
    let asset = format!("/api/admin/assets/{image}");

    assert_eq!(icon["kind"], "image");
    assert_eq!(icon["alt"], "Frasco");
    assert_eq!(site.get(&format!("/api/assets/{key}"), &[]).status(), 200);

    let refused = site.write("DELETE", &asset, auth, json!({}));
    assert_eq!(json_body(refused)["error"]["code"], "CONFLICT");

    save(site, auth, json!({"iconAssetId": null}));
    let cleared = read(site, doc, "/api/courses/matematica", DETAIL);

    assert_eq!(cleared["course"]["icon"], Value::Null);
    assert_eq!(site.write("DELETE", &asset, auth, json!({})).status(), 200);
    assert_eq!(site.get(&format!("/api/assets/{key}"), &[]).status(), 404);
}

fn save(site: &Site, auth: &[(&str, &str)], change: Value) {
    let revision = json!({"revision": item(site, auth, COURSE)["revision"]});
    let saved = site.write("PUT", COURSE, auth, merged(revision, &change));

    assert_eq!(saved.status(), 200);
}

fn read(site: &Site, doc: &Value, path: &str, template: &str) -> Value {
    let response = site.get(path, &[]);

    assert_eq!(response.status(), 200, "{path}");
    let data = json_body(response);
    let content = &doc["paths"][template]["get"]["responses"]["200"]["content"];
    let scoped = json!({
        "components": doc["components"],
        "allOf": [content["application/json"]["schema"]]
    });
    let validator = jsonschema::draft202012::new(&scoped).expect("compile schema");
    let errors = validator
        .iter_errors(&data)
        .map(|error| format!("{} {error}", error.instance_path()))
        .collect::<Vec<_>>();

    assert!(errors.is_empty(), "{path}: {}", errors.join("\n"));
    data
}
