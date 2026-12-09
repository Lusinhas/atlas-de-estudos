use serde_json::json;

use super::note;
use crate::host::Site;
use crate::notebook::{CHANGES, code, push};

pub(crate) fn limits(site: &Site, student: &str) {
    let many: Vec<_> = (0..101)
        .map(|n| note(&format!("n{n}"), json!(null), "x"))
        .collect();
    let big =
        json!([{"id": "big", "collection": "essay", "payload": "x".repeat(70_000)}]);
    let huge: Vec<_> = (0..20)
        .map(|n| note(&format!("h{n}"), json!(null), &"y".repeat(60_000)))
        .collect();

    assert_eq!(
        code(push(site, student, json!(many))),
        (400, json!("INVALID_INPUT"))
    );
    assert_eq!(
        code(push(site, student, big)),
        (413, json!("PAYLOAD_TOO_LARGE"))
    );
    assert_eq!(
        code(push(site, student, json!(huge))),
        (413, json!("PAYLOAD_TOO_LARGE"))
    );

    for query in ["?limit=0", "?limit=101", "?cursor=abc", "?cursor=-1"] {
        let response = site.get(&format!("{CHANGES}{query}"), &[("cookie", student)]);

        assert_eq!(code(response), (400, json!("INVALID_INPUT")), "{query}");
    }
}
