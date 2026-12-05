use std::{collections::HashMap, sync::OnceLock};

pub(super) type Stages = HashMap<String, Vec<String>>;
type Plans = HashMap<String, Stages>;

pub(in crate::features::catalog) const EDITORIAL_PLAN: &str =
    include_str!(concat!(env!("CARGO_MANIFEST_DIR"), "/data/stages.json"));

static PLANS: OnceLock<Plans> = OnceLock::new();

pub(in crate::features::catalog) fn authored(course: &str) -> Option<&'static Stages> {
    PLANS
        .get_or_init(|| {
            serde_json::from_str(EDITORIAL_PLAN).expect("valid editorial curriculum")
        })
        .get(course)
}
