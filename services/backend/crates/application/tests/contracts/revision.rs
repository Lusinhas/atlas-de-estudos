use std::sync::Barrier;

use serde_json::{Value, json};

use super::session::Session;
use crate::host::{Site, json_body};

pub fn edit(site: &Site, session: &Session, reader: &[(&str, &str)]) {
    let question = &site.settings.question;
    let resource = format!("/api/admin/questions/{question}");
    let headers = [("cookie", session.cookies.as_str())];
    let snapshot = site.get(&resource, &headers);

    assert_eq!(snapshot.status(), 200);
    let snapshot = json_body(snapshot);
    let revision = snapshot["revision"].as_str().expect("revision token");

    let endpoint = format!("{resource}/hints");
    let missing =
        site.write("PATCH", &endpoint, &headers, json!({ "hints": ["Negado"] }));

    assert_eq!(missing.status(), 403);
    let hints = ["Use o numerador.", "Trace duas barras."];
    let outcomes = competing_updates(site, session, &endpoint, revision, hints);
    let mut sorted = outcomes;
    sorted.sort();

    assert_eq!(sorted, [200, 409]);

    let winner = outcomes.iter().position(|status| *status == 200).unwrap();
    let current = site.get(&format!("/api/questions/{question}"), reader);

    assert_eq!(current.status(), 200);
    assert_eq!(json_body(current)["hints"], json!([hints[winner]]));
    preserve_solutions(site, session, &resource, reader);
}

fn preserve_solutions(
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

fn competing_updates(
    site: &Site,
    session: &Session,
    endpoint: &str,
    revision: &str,
    hints: [&str; 2],
) -> [u16; 2] {
    let barrier = Barrier::new(2);
    let update = |hint: &str| {
        let headers = [
            ("cookie", session.cookies.as_str()),
            ("x-csrf-token", session.csrf.as_str()),
        ];
        let payload = json!({ "revision": revision, "hints": [hint] });
        barrier.wait();
        site.write("PATCH", endpoint, &headers, payload)
            .status()
            .as_u16()
    };

    std::thread::scope(|scope| {
        hints
            .map(|hint| scope.spawn(move || update(hint)))
            .map(|task| task.join().unwrap())
    })
}
