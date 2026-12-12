use serde_json::{Value, json};

use super::areas::PATH;
use crate::curriculum::{item, merged, refused};
use crate::host::{Site, json_body};

pub(super) fn immutable(site: &Site, auth: &[(&str, &str)], path: &str) {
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

pub(super) fn removal(site: &Site, auth: &[(&str, &str)]) {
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
