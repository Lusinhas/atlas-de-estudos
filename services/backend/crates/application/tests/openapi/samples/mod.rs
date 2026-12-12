mod assessment;
mod facets;
mod listing;
mod media;

use crate::host::Site;
use jsonschema::Validator;
use serde_json::{Value, json};

pub(super) fn verify(site: &Site, doc: &Value) {
    listing::verify(site, doc);
    facets::verify(site, doc);
    assessment::verify(site, doc);
    media::verify(site, doc);
}

pub(super) fn validator(doc: &Value, schema: &Value) -> Validator {
    assert!(!schema.is_null(), "missing JSON schema");
    let scoped = json!({"components":doc["components"], "allOf":[schema]});
    jsonschema::draft202012::new(&scoped).expect("compile schema with local components")
}

pub(super) fn pagination(doc: &Value) {
    let list = doc["paths"]["/api/questions"]["get"]["parameters"]
        .as_array()
        .unwrap();
    let size = list
        .iter()
        .find(|p| p["name"] == "pageSize" && p["in"] == "query")
        .unwrap();
    let validate = validator(doc, &size["schema"]);

    assert!(validate.is_valid(&json!(1)));
    assert!(validate.is_valid(&json!(100)));
    assert!(!validate.is_valid(&json!(0)));
    assert!(!validate.is_valid(&json!(101)));
}
