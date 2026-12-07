use serde_json::{Value, json};

use super::{Accounts, CHANGES, code, pull, push};
use crate::host::{Site, json_body};

fn note(id: &str, base: Value, text: &str) -> Value {
    json!({
        "id": id,
        "collection": "note",
        "payload": {"text": text},
        "baseVersion": base
    })
}

pub(super) fn exchange(site: &Site, accounts: &Accounts) {
    let student = accounts.student.as_str();
    let created = push(
        site,
        student,
        json!([note("a", json!(null), "um"), note("b", json!(0), "dois")]),
    );

    assert_eq!(created.status(), 200);
    assert_eq!(
        json_body(created),
        json!({
            "applied": [{"id": "a", "version": 1}, {"id": "b", "version": 1}],
            "conflicts": []
        })
    );

    let page = pull(site, student, "");
    let cursor = page["nextCursor"].as_str().unwrap().to_owned();

    assert_eq!(page["hasMore"], false);
    assert_eq!(page["records"][0]["payload"], json!({"text": "um"}));
    assert_eq!(page["records"][1]["deleted"], false);
    assert!(
        page["records"][0]["updatedAt"]
            .as_str()
            .unwrap()
            .ends_with('Z')
    );
    assert_eq!(
        pull(site, student, &format!("?cursor={cursor}"))["records"],
        json!([])
    );

    isolate(site, accounts, &cursor);
    conflict(site, student, &cursor);
}

fn isolate(site: &Site, accounts: &Accounts, cursor: &str) {
    assert_eq!(pull(site, &accounts.admin, "")["records"], json!([]));

    let other = push(
        site,
        &accounts.admin,
        json!([note("a", json!(null), "equipe")]),
    );

    assert_eq!(
        json_body(other)["applied"],
        json!([{"id": "a", "version": 1}])
    );
    assert_eq!(
        pull(site, &accounts.student, &format!("?cursor={cursor}"))["records"],
        json!([])
    );
    assert_eq!(
        pull(site, &accounts.admin, "")["records"][0]["payload"]["text"],
        "equipe"
    );
}

fn conflict(site: &Site, student: &str, cursor: &str) {
    let stale = json_body(push(site, student, json!([note("a", json!(0), "outro")])));

    assert_eq!(stale["applied"], json!([]));
    assert_eq!(stale["conflicts"][0]["payload"], json!({"text": "um"}));
    assert_eq!(stale["conflicts"][0]["version"], 1);

    let update = json!([note("a", json!(1), "três")]);
    let saved = json_body(push(site, student, update.clone()));
    let repeated = json_body(push(site, student, update));

    assert_eq!(saved["applied"], json!([{"id": "a", "version": 2}]));
    assert_eq!(
        repeated,
        json!({"applied": [{"id": "a", "version": 2}], "conflicts": []})
    );

    let page = pull(site, student, &format!("?cursor={cursor}"));

    assert_eq!(page["records"].as_array().unwrap().len(), 1);
    assert_eq!(page["records"][0]["payload"]["text"], "três");

    let first = pull(site, student, "?limit=1");

    assert_eq!(first["records"].as_array().unwrap().len(), 1);
    assert_eq!(first["hasMore"], true);
}

pub(super) fn limits(site: &Site, student: &str) {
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
