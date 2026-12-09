use serde_json::{Value, json};

use crate::contracts::Session;
use crate::host::{Site, json_body};

pub(super) fn preserve_solutions(
    site: &Site,
    session: &Session,
    resource: &str,
    reader: &[(&str, &str)],
) {
    let headers = [
        ("cookie", session.cookies.as_str()),
        ("x-csrf-token", session.csrf.as_str()),
    ];
    let current = json_body(site.get(resource, &headers));
    let changes = json!({
        "revision": current["revision"],
        "solution": current["solution"],
        "solutions": [
            {"title": "Pela escala", "steps": []},
            {"title": "Pela proporção", "steps": []}
        ]
    });
    let rejected = site.write("PUT", resource, &headers, changes);
    assert_eq!(rejected.status(), 400);
    assert_eq!(json_body(rejected)["error"]["code"], "INVALID_INPUT");
    assert_eq!(json_body(site.get(resource, &headers)), current);

    let change = json!({
        "revision": current["revision"],
        "solution": {"title": "Pela proporção", "steps": []}
    });
    let saved = site.write("PUT", resource, &headers, change);
    assert_eq!(saved.status(), 200);
    let item = &json_body(saved)["item"];

    assert_eq!(item["solutions"].as_array().unwrap().len(), 1);
    let public = format!("/api/questions/{}", site.settings.question);
    assert_eq!(
        json_body(site.get(&public, reader))["solution"]["id"],
        item["solution"]["id"]
    );

    let updated = site.write("PUT", resource, &headers, item);
    assert_eq!(updated.status(), 200);
    let updated = json_body(updated);

    assert_eq!(updated["solutions"], item["solutions"]);
    assert_eq!(updated["choices"], item["choices"]);

    let updated = edit_solution_aliases(site, resource, &headers);
    let clear = json!({
        "revision": updated["revision"],
        "solution": updated["solution"],
        "solutions": []
    });
    let cleared = site.write("PUT", resource, &headers, clear);
    assert_eq!(cleared.status(), 200);
    assert_eq!(json_body(cleared)["solutions"], json!([]));
}

fn edit_solution_aliases(
    site: &Site,
    resource: &str,
    headers: &[(&str, &str)],
) -> Value {
    let mut current = json_body(site.get(resource, headers));
    for (path, title) in [
        ("/solution/title", "Pela escala"),
        ("/solutions/0/title", "Pelo desenho"),
    ] {
        let mut item = current["item"].clone();
        *item.pointer_mut(path).unwrap() = json!(title);

        let changed = site.write("PUT", resource, headers, item);
        assert_eq!(changed.status(), 200);
        current = json_body(site.get(resource, headers));
        assert_eq!(current["solution"]["title"], title);
        assert_eq!(current["solutions"], json!([current["solution"]]));
    }

    let mut conflict = current["item"].clone();
    conflict["solution"]["title"] = json!("Uma versão");
    conflict["solutions"][0]["title"] = json!("Outra versão");

    let refused = site.write("PUT", resource, headers, conflict);
    assert_eq!(refused.status(), 400);
    assert_eq!(json_body(refused)["error"]["code"], "INVALID_INPUT");
    assert_eq!(json_body(site.get(resource, headers)), current);
    current
}
