use serde_json::json;

use crate::host::{Response, Site, json_body};
use crate::notebook::{Accounts, CHANGES, code, pull};

const CLAIM: &str = "x-atlas-student";

pub(crate) fn claims(site: &Site, accounts: &Accounts) {
    let student = accounts.student.as_str();
    let own = id(site, student);
    let other = id(site, &accounts.admin);
    let before = pull(site, student, "");

    for claim in [other.as_str(), ""] {
        let headers = [("cookie", student), (CLAIM, claim)];

        for response in requests(site, &headers) {
            assert_eq!(code(response), (409, json!("OWNER_MISMATCH")), "{claim}");
        }
    }

    assert_eq!(pull(site, student, ""), before);

    let headers = [("cookie", student), (CLAIM, own.as_str())];
    let [read, saved, erased] = requests(site, &headers);

    assert_eq!(read.status(), 200);
    assert_eq!(json_body(saved)["applied"][0]["id"], "dono");
    assert_eq!(erased.status(), 200);
}

fn requests(site: &Site, headers: &[(&str, &str)]) -> [Response; 3] {
    let record = json!({
        "records": [{"id": "dono", "collection": "note", "payload": 1}]
    });

    [
        site.get(CHANGES, headers),
        site.write("POST", CHANGES, headers, &record),
        site.write("DELETE", "/api/notebook", headers, json!(null)),
    ]
}

fn id(site: &Site, cookie: &str) -> String {
    let session = json_body(site.get("/api/student/session", &[("cookie", cookie)]));

    session["id"].as_str().unwrap().to_owned()
}
