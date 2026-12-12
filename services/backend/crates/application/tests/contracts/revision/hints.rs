use std::sync::Barrier;

use serde_json::json;

use super::solutions::preserve_solutions;
use crate::contracts::Session;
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
