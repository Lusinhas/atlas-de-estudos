use serde_json::{Value, json};

use crate::curriculum::{BOTH, MISSING, PRESET, RASTER, item, merged, refused};
use crate::host::{Site, json_body};

const PATH: &str = "/api/admin/courses";

pub(crate) fn verify(
    site: &Site,
    auth: &[(&str, &str)],
    area: &str,
    image: &str,
) -> String {
    let body = json!({
        "slug": "quimica",
        "title": "Química",
        "area": area,
        "iconPreset": "flask"
    });
    let created = site.write("POST", PATH, auth, body);

    assert_eq!(created.status(), 201);
    let record = json_body(created)["item"].clone();
    let id = record["id"].as_str().unwrap().to_owned();

    assert_eq!(record["iconPreset"], "flask");
    assert_eq!(record["iconAssetId"], Value::Null);
    assert_eq!(record["description"], "");
    assert_eq!(record["level"], "livre");

    invalid(site, auth, area);
    custom(site, auth, &format!("{PATH}/{id}"), image);
    listing(site, auth);
    id
}

fn invalid(site: &Site, auth: &[(&str, &str)], area: &str) {
    let duplicated = "Já existe uma disciplina com este identificador.";
    let base = json!({"slug": "biologia", "title": "Biologia", "area": area});

    for (change, message) in [
        (
            json!({"iconPreset": "flask", "iconAssetId": "escala"}),
            BOTH,
        ),
        (json!({"iconPreset": "dragao"}), PRESET),
        (json!({"iconAssetId": "inexistente"}), MISSING),
        (json!({"iconAssetId": "escala"}), RASTER),
        (
            json!({"area": "astronomia"}),
            "Escolha uma categoria cadastrada.",
        ),
        (json!({"slug": "matematica"}), duplicated),
    ] {
        let body = merged(base.clone(), &change);
        refused(site.write("POST", PATH, auth, body), 400, message);
    }

    let untitled = json!({"slug": "biologia", "area": area});
    let search = json_body(site.get(&format!("{PATH}?search=Biologia"), auth));

    assert_eq!(site.write("POST", PATH, auth, untitled).status(), 400);
    assert_eq!(search["total"], 0);
}

fn custom(site: &Site, auth: &[(&str, &str)], path: &str, image: &str) {
    let current = item(site, auth, path);
    let revision = json!({"revision": current["revision"]});
    let partial = merged(revision.clone(), &json!({"iconAssetId": image}));

    refused(site.write("PUT", path, auth, partial), 400, BOTH);
    assert_eq!(item(site, auth, path), current);

    let change = json!({"iconPreset": null, "iconAssetId": image});
    let saved = site.write("PUT", path, auth, merged(revision.clone(), &change));

    assert_eq!(saved.status(), 200);
    let saved = json_body(saved)["item"].clone();
    let key = saved["iconAsset"]["key"].as_str().unwrap();

    assert_eq!(saved["iconAssetId"], image);
    assert_eq!(saved["iconAsset"]["alt"], "Frasco");
    assert_eq!(saved["iconAsset"]["url"], format!("/api/assets/{key}"));

    let stale = merged(revision, &json!({"title": "Química geral"}));
    assert_eq!(site.write("PUT", path, auth, stale).status(), 409);
}

fn listing(site: &Site, auth: &[(&str, &str)]) {
    let listing = json_body(site.get(&format!("{PATH}?search=Qu"), auth));
    let course = &listing["items"][0];

    assert_eq!(listing["total"], 1);
    assert_eq!(course["slug"], "quimica");
    assert_eq!(course["areaName"], "Exatas");
    assert_eq!(course["moduleCount"], 0);
}
