mod claims;
mod names;

use serde_json::json;

use crate::{
    access,
    host::{Site, json_body},
};

const PROFILE: &str = "/api/student/profile";

pub(super) fn verify(site: &Site) {
    let fixture = site.settings.student.as_ref().unwrap();
    let pending = access::login(site, &fixture.email, true);
    let expired = format!("atlas_student_session={}", fixture.expired);

    for cookies in [None, Some(expired.as_str()), Some(pending.as_str())] {
        let headers: Vec<_> =
            cookies.map(|value| ("cookie", value)).into_iter().collect();
        let session = json_body(site.get("/api/student/session", &headers));
        assert!(session.get("username").is_none());

        let result =
            site.write("PATCH", PROFILE, &headers, json!({"username":"Ana_42"}));
        assert_eq!(result.status(), 401);
    }

    let first = format!("atlas_student_session={}", fixture.session);
    let second = access::login(site, &fixture.publisher, false);
    let headers = [
        ("cookie", first.as_str()),
        ("origin", "https://other.example"),
    ];
    let cross_site = site.write("PATCH", PROFILE, &headers, json!({"username":null}));
    assert_eq!(cross_site.status(), 403);
    assert_eq!(json_body(cross_site)["error"]["code"], "ORIGIN_INVALID");

    names::verify(site, &first, &second);
}
