mod coverage;
mod paths;
mod privacy;
mod structure;

use crate::host::Site;
use serde_json::Value;

pub(super) fn verify(site: &Site, doc: &Value) {
    structure::validate(doc);
    coverage::compare(site, doc);
}
