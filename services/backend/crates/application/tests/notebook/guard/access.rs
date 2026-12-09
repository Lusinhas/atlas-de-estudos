use serde_json::json;

use crate::access;
use crate::host::Site;
use crate::notebook::{CHANGES, code};

pub(crate) fn required(site: &Site, student: &str) {
    let settings = site.settings.student.as_ref().unwrap();
    let expired = format!("atlas_student_session={}", settings.expired);
    let pending = access::login(site, &settings.email, true);
    let record = json!({"records": [{"id": "a", "collection": "note", "payload": 1}]});

    for cookie in ["", expired.as_str(), pending.as_str()] {
        let headers = [("cookie", cookie)];
        let refused = [
            site.get(CHANGES, &headers),
            site.write("POST", CHANGES, &headers, &record),
            site.write("DELETE", "/api/notebook", &headers, json!(null)),
            site.get("/api/notebook/live", &headers),
        ];

        for response in refused {
            assert_eq!(code(response), (401, json!("SESSION_REQUIRED")), "{cookie}");
        }
    }

    let headers = [("cookie", student), ("origin", "https://elsewhere.example")];
    let foreign = site.write("POST", CHANGES, &headers, &record);
    let erase = site.write("DELETE", "/api/notebook", &headers, json!(null));

    assert_eq!(code(foreign), (403, json!("ORIGIN_INVALID")));
    assert_eq!(code(erase), (403, json!("ORIGIN_INVALID")));

    let body = record.to_string().into_bytes();

    for kind in ["text/plain", "application/jsonp", ""] {
        let headers = [("cookie", student), ("content-type", kind)];
        let response = site.submit("POST", CHANGES, &headers, body.clone());

        assert_eq!(
            code(response),
            (415, json!("UNSUPPORTED_MEDIA_TYPE")),
            "{kind}"
        );
    }

    let typed = [
        ("cookie", student),
        ("content-type", "Application/JSON; charset=utf-8"),
    ];
    let shape = json!({"records": "nada"}).to_string().into_bytes();
    let accepted = site.submit("POST", CHANGES, &typed, shape);

    assert_eq!(code(accepted), (400, json!("INVALID_INPUT")));

    let plain = site.get("/api/notebook/live", &[("cookie", student)]);

    assert_eq!(code(plain), (426, json!("UPGRADE_REQUIRED")));

    let reply = site.get(CHANGES, &[("cookie", student)]);
    let cache = reply.headers()["cache-control"].to_str().unwrap();

    assert_eq!(cache, "private, no-store");
}
