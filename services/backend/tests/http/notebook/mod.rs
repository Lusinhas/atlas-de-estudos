mod access;
mod erase;
mod owner;
mod records;

use serde_json::{Value, json};

use crate::host::{Response, Site, json_body};

const CHANGES: &str = "/api/notebook/changes";

pub(super) struct Accounts {
    pub student: String,
    pub admin: String,
    pub editor: String,
}

pub(super) fn verify(site: &Site) {
    let accounts = accounts(site);

    access::required(site, &accounts.student);
    records::exchange(site, &accounts);
    records::limits(site, &accounts.student);
    erase::wipe(site, &accounts);
    owner::claims(site, &accounts);
}

pub(super) fn open(site: &Site) {
    let accounts = accounts(site);

    access::required(site, &accounts.student);
    records::exchange(site, &accounts);
}

fn accounts(site: &Site) -> Accounts {
    let student = site.settings.student.as_ref().unwrap();

    Accounts {
        student: format!("atlas_student_session={}", student.session),
        admin: crate::access::login(site, &student.admin, false),
        editor: crate::access::login(site, &student.publisher, false),
    }
}

fn push(site: &Site, cookie: &str, records: Value) -> Response {
    site.write(
        "POST",
        CHANGES,
        &[("cookie", cookie)],
        json!({ "records": records }),
    )
}

fn pull(site: &Site, cookie: &str, query: &str) -> Value {
    let response = site.get(&format!("{CHANGES}{query}"), &[("cookie", cookie)]);

    assert_eq!(response.status(), 200, "{query}");
    json_body(response)
}

fn code(response: Response) -> (u16, Value) {
    let status = response.status().as_u16();

    (status, json_body(response)["error"]["code"].clone())
}
