use serde_json::{Value, json};

use crate::site::{ADMIN, PUBLIC, change, headers, identity, png, upload};
use crate::{
    contracts::{self, Session},
    host::{Site, json_body},
};

const SHARED: &str = "public, max-age=0, s-maxage=60";

pub(crate) fn defaults(site: &Site, admin: &Session) {
    let response = site.get(PUBLIC, &[]);
    let fields = response.headers().clone();

    assert_eq!(response.status(), 200);
    assert_eq!(fields["cache-control"], SHARED);
    assert!(fields.get("set-cookie").is_none() && fields.get("vary").is_none());

    let body = json_body(response);
    let version = body["version"].as_str().expect("identity version");
    let expected = json!({
        "name": "Atlas de Estudos",
        "shortName": "Atlas",
        "icon": null,
        "version": version
    });

    assert_eq!(body, expected);
    assert_eq!(fields["etag"], format!("\"{version}\""));
    conforms(site, admin, &body);
    revalidates(site, PUBLIC, &format!("\"{version}\""));
}

pub(crate) fn open(site: &Site) {
    let session = contracts::login(site);
    let public = site.get(PUBLIC, &[]);

    assert_eq!(public.headers()["cache-control"], SHARED);

    let changed = change(site, &session, json!({ "icon": upload(&png(192, 192)) }));
    let url = changed["icon"]["url"].as_str().expect("icon address");
    let icon = site.get(url, &[]);

    assert_eq!(icon.status(), 200);
    assert_eq!(
        icon.headers()["cache-control"],
        "public, max-age=31536000, immutable"
    );
    assert_eq!(site.get(ADMIN, &headers(&session)).status(), 200);
    conforms(site, &session, &identity(site));
}

pub(crate) fn revalidates(site: &Site, path: &str, etag: &str) {
    let mut response = site.get(path, &[("if-none-match", etag)]);

    assert_eq!(response.status(), 304, "{path}");
    assert_eq!(response.headers()["etag"], etag);
    assert!(response.body_mut().read_to_vec().unwrap().is_empty());
}

pub(crate) fn conforms(site: &Site, session: &Session, body: &Value) {
    let doc = json_body(site.get("/api/openapi.json", &headers(session)));
    let reply = &doc["paths"][PUBLIC]["get"]["responses"]["200"];
    let schema = &reply["content"]["application/json"]["schema"];
    let scoped = json!({
        "components": doc["components"],
        "allOf": [schema]
    });
    let validator = jsonschema::draft202012::new(&scoped).expect("identity schema");

    assert!(validator.is_valid(body), "{body}");
}
