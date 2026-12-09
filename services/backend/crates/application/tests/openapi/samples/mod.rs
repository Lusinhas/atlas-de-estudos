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
