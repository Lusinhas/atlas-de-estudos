mod admin;
mod brand;

use serde_json::Value;

use crate::{
    contracts::Session,
    host::{Fixture, Response, Site, json_body},
    roles,
};
use brand::{data_url, key, png, upload, webp};

const ADMIN: &str = "/api/admin/site";

const PUBLIC: &str = "/api/site";

struct Viewers {
    student: String,
    editor: Session,
    admin: Session,
}

#[test]
fn administrators_rename_the_site_and_replace_its_icon() {
    let (fixture, site) = Fixture::restricted(false);
    let viewers = Viewers::sign_in(&site);

    brand::defaults(&site, &viewers.admin);
    admin::refusals(&site, &viewers);
    admin::validation(&site, &viewers.admin);
    admin::rename(&site, &viewers.admin);
    brand::lifecycle(&site, &viewers.admin);
    admin::restore(&site, &viewers.admin);
    admin::history(&site, &viewers.admin);
    fixture.finish();
}

#[test]
fn open_installations_keep_the_identity_in_public_caches() {
    let (fixture, site) = Fixture::access("0");

    brand::open(&site);
    fixture.finish();
}

impl Viewers {
    fn sign_in(site: &Site) -> Self {
        let accounts = site.settings.student.as_ref().unwrap();

        Self {
            student: format!("atlas_student_session={}", accounts.session),
            editor: roles::panel(site, &accounts.publisher, "editor"),
            admin: roles::panel(site, &accounts.admin, "admin"),
        }
    }
}

fn headers(session: &Session) -> [(&str, &str); 2] {
    [
        ("cookie", session.cookies.as_str()),
        ("x-csrf-token", session.csrf.as_str()),
    ]
}

fn change(site: &Site, session: &Session, body: Value) -> Value {
    let response = site.write("PATCH", ADMIN, &headers(session), &body);

    assert_eq!(response.status(), 200, "{body}");
    json_body(response)
}

fn identity(site: &Site) -> Value {
    let response = site.get(PUBLIC, &[]);

    assert_eq!(response.status(), 200);
    json_body(response)
}

fn refused(response: Response, status: u16, code: &str, label: &str) -> Value {
    assert_eq!(response.status(), status, "{label}");

    let error = json_body(response)["error"].clone();

    assert_eq!(error["code"], code, "{label}");
    error
}
