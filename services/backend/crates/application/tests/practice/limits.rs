use serde_json::{Value, json};

use crate::host::{Response, Site, json_body};

const SIMULATIONS: &str = "/api/simulations";

pub(crate) fn verify(site: &Site) {
    assessment(site);
    draw(site);
    attempts(site);
}

fn assessment(site: &Site) {
    let lesson = json_body(site.get("/api/lessons/matematica/unidades", &[]));
    let id = lesson["lesson"]["id"].as_str().expect("lesson identifier");
    let path = format!("/api/assessments/{id}");
    let padded = json!({"answers": [], "version": "v", "note": "x".repeat(4096)});

    assert_eq!(site.write("POST", &path, &[], padded).status(), 413);
}

fn draw(site: &Site) {
    for count in ["0", "61", "dez"] {
        let response = site.get(&format!("{SIMULATIONS}?count={count}"), &[]);

        assert_eq!(code(response), (400, json!("INVALID_COUNT")), "{count}");
    }

    let full = site.get(&format!("{SIMULATIONS}?count=60"), &[]);

    assert_eq!(full.status(), 200);
}

fn attempts(site: &Site) {
    let most = json!({"answers": answers(60)});
    let report = json_body(site.write("POST", SIMULATIONS, &[], most));

    assert_eq!(report["changed"], 60);
    assert_eq!(report["items"].as_array().unwrap().len(), 60);

    for (body, label) in [
        (json!({"answers": answers(61)}), "61 answers"),
        (json!({"answers": []}), "no answers"),
    ] {
        let response = site.write("POST", SIMULATIONS, &[], body);

        assert_eq!(code(response), (400, json!("INVALID_ATTEMPT")), "{label}");
    }

    let padded = json!({"answers": answers(1), "note": "x".repeat(20_000)});

    assert_eq!(site.write("POST", SIMULATIONS, &[], padded).status(), 413);
}

fn answers(count: usize) -> Vec<Value> {
    (0..count)
        .map(|n| {
            json!({
                "id": format!("ausente-{n}"),
                "revision": "r1",
                "choice": null
            })
        })
        .collect()
}

fn code(response: Response) -> (u16, Value) {
    let status = response.status().as_u16();

    (status, json_body(response)["error"]["code"].clone())
}
