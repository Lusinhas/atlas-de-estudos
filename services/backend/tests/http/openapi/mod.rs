mod contract;
mod samples;

use crate::host::{Site, json_body};

pub(super) fn verify(site: &Site) {
    let response = site.get("/api/openapi.json", &[]);
    assert_eq!(response.status(), 200);
    assert_eq!(response.headers()["content-type"], "application/json");

    let doc = json_body(response);

    contract::verify(site, &doc);
    samples::verify(site, &doc);
}
