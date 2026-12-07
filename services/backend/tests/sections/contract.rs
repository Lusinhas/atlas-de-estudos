use serde_json::{Value, json};

use super::super::{
    Section::{self, Questions},
    section::owners,
};
use super::hiding;

const DOCUMENT: &str = include_str!(concat!(env!("OUT_DIR"), "/openapi.json"));

const METHODS: [&str; 5] = ["get", "head", "post", "put", "patch"];

fn document() -> Value {
    serde_json::from_str(DOCUMENT).unwrap()
}

#[test]
fn hideable_operations_document_the_hidden_section_error() {
    let doc = document();

    for (path, item) in doc["paths"].as_object().unwrap() {
        let owned = !owners(path).is_empty();

        for (method, operation) in item.as_object().unwrap() {
            if !METHODS.contains(&method.as_str()) {
                continue;
            }

            let missing = &operation["responses"]["404"]["description"];
            let hidden = missing
                .as_str()
                .is_some_and(|text| text.contains("SECTION_HIDDEN"));

            assert_eq!(hidden, owned, "{method} {path}");
        }
    }
}

#[test]
fn visibility_is_published_without_a_session() {
    let doc = document();
    let read = &doc["paths"]["/api/sections"]["get"];
    let schema = &doc["components"]["schemas"]["Sections"]["properties"]["visible"];
    let keys: Vec<_> = Section::ALL.iter().map(|section| section.key()).collect();

    assert!(read.get("security").is_none());
    assert!(read["responses"].get("401").is_none());
    assert_eq!(schema["required"], json!(keys));
}

#[test]
fn administrative_listing_follows_the_published_order() {
    let listing = hiding(&[Questions]).listing();
    let keys: Vec<_> = listing["sections"]
        .as_array()
        .unwrap()
        .iter()
        .map(|entry| entry["key"].as_str().unwrap())
        .collect();
    let mut positions = Section::ALL.iter().enumerate();

    assert!(positions.all(|(index, section)| *section as usize == index));
    assert_eq!(keys, Section::ALL.map(Section::key));
    assert_eq!(listing["sections"][1]["visible"], false);
}

#[test]
fn public_view_reports_every_section() {
    let expected = json!({
        "visible": {
            "lessons": true,
            "questions": false,
            "exams": true,
            "simulations": true,
            "writing": true,
            "training": true
        }
    });

    assert_eq!(hiding(&[Questions]).public(), expected);
}
