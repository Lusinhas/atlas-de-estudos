use serde_json::{Value, json};

use super::{BOTH, MISSING, PRESET, RASTER, SLUG, item, merged, refused};
use crate::host::{Site, json_body};

const PATH: &str = "/api/admin/areas";

pub(super) fn verify(site: &Site, auth: &[(&str, &str)]) -> String {
    let listing = json_body(site.get(&format!("{PATH}?search=matem"), auth));
    let seeded = &listing["items"][0];

    assert_eq!(listing["total"], 1);
    assert_eq!(seeded["name"], "Matemática");
    assert_eq!(seeded["courseCount"], 1);
    assert_eq!(seeded["subjectCount"], 1);

    let body = json!({"slug": "exatas", "name": "Ciências Exatas", "position": 5});
    let created = site.write(
        "POST",
        PATH,
        auth,
        merged(body, &json!({"iconPreset": "book"})),
    );

    assert_eq!(created.status(), 201);
    let record = json_body(created)["item"].clone();

    assert_eq!(record["description"], "");
    assert_eq!(record["iconPreset"], "book");
    assert_eq!(record["iconAsset"], Value::Null);

    invalid(site, auth);
    immutable(
        site,
        auth,
        &format!("{PATH}/{}", record["id"].as_str().unwrap()),
    );
    removal(site, auth);
    "exatas".to_owned()
}

fn invalid(site: &Site, auth: &[(&str, &str)]) {
    for (change, message) in [
        (
            json!({"slug": "exatas"}),
            "Já existe uma categoria com este identificador.",
        ),
        (json!({"slug": "Exatas Puras"}), SLUG),
        (json!({"iconPreset": "dragao"}), PRESET),
        (json!({"iconPreset": "book", "iconAssetId": "escala"}), BOTH),
        (json!({"iconAssetId": "escala"}), RASTER),
        (json!({"iconAssetId": "ausente"}), MISSING),
    ] {
        let body = merged(json!({"slug": "outra", "name": "Outra"}), &change);
        refused(site.write("POST", PATH, auth, body), 400, message);
    }

    let unnamed = site.write("POST", PATH, auth, json!({"slug": "outra"}));
    let search = json_body(site.get(&format!("{PATH}?search=outra"), auth));

    assert_eq!(unnamed.status(), 400);
    assert_eq!(search["total"], 0);
}

fn immutable(site: &Site, auth: &[(&str, &str)], path: &str) {
    let current = item(site, auth, path);
    let message = "O identificador da categoria não muda depois da criação.";
    let revision = json!({"revision": current["revision"]});
    let rename = merged(revision.clone(), &json!({"slug": "renomeada"}));

    refused(site.write("PUT", path, auth, rename), 400, message);
    assert_eq!(item(site, auth, path), current);

    let change = json!({
        "slug": "exatas",
        "name": "Exatas",
        "position": null,
        "iconPreset": null
    });
    let saved = site.write("PUT", path, auth, merged(revision, &change));

    assert_eq!(saved.status(), 200);
    let saved = json_body(saved)["item"].clone();

    assert_eq!(saved["name"], "Exatas");
    assert_eq!(saved["position"], 0);
    assert_eq!(saved["iconPreset"], Value::Null);
    assert_ne!(saved["revision"], current["revision"]);
}

fn removal(site: &Site, auth: &[(&str, &str)]) {
    let message = "Mova as disciplinas e os assuntos antes de excluir a categoria.";
    let seeded = format!("{PATH}/matematica");
    let body = json!({"slug": "temporaria", "name": "Temporária"});

    refused(site.remove(&seeded, auth), 409, message);

    let created = json_body(site.write("POST", PATH, auth, body));
    let path = format!("{PATH}/{}", created["id"].as_str().unwrap());
    let stale = format!("{path}?revision=revisao-antiga");
    let unversioned = site.write("DELETE", &path, auth, json!({}));
    let outdated = site.write("DELETE", &stale, auth, json!({}));

    assert_eq!(unversioned.status(), 400);
    assert_eq!(json_body(outdated)["error"]["code"], "CONFLICT");
    assert_eq!(site.get(&path, auth).status(), 200);
    assert_eq!(site.remove(&path, auth).status(), 200);
    assert_eq!(site.get(&path, auth).status(), 404);
}
