use serde_json::{Value, json};

use crate::curriculum::{BOTH, MISSING, PRESET, RASTER, SLUG, merged, refused};
use crate::host::{Site, json_body};

pub(super) const PATH: &str = "/api/admin/areas";

pub(crate) fn verify(site: &Site, auth: &[(&str, &str)]) -> String {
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
    super::changes::immutable(
        site,
        auth,
        &format!("{PATH}/{}", record["id"].as_str().unwrap()),
    );
    super::changes::removal(site, auth);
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
