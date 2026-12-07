mod admin;
mod boundaries;
mod reads;
mod summary;

use serde_json::{Value, json};

use crate::{
    contracts::Session,
    host::{Fixture, Response, Site, json_body},
};

const ADMIN: &str = "/api/admin/sections";

struct Viewers {
    student: String,
    editor: Session,
    admin: Session,
}

#[test]
fn hidden_sections_close_to_students_and_stay_open_to_staff() {
    let (fixture, site) = Fixture::restricted(false);
    let viewers = Viewers::sign_in(&site);

    admin::refusals(&site, &viewers);
    reads::questions(&site, &viewers);
    reads::everything(&site, &viewers);
    boundaries::shared(&site, &viewers);
    admin::history(&site, &viewers.admin);
    fixture.finish();
}

#[test]
fn open_catalog_hides_sections_from_visitors_but_not_from_staff_accounts() {
    let (fixture, site) = Fixture::access("0");
    boundaries::open(&site);
    fixture.finish();
}

impl Viewers {
    fn sign_in(site: &Site) -> Self {
        let accounts = site.settings.student.as_ref().unwrap();

        Self {
            student: format!("atlas_student_session={}", accounts.session),
            editor: crate::roles::panel(site, &accounts.publisher, "editor"),
            admin: crate::roles::panel(site, &accounts.admin, "admin"),
        }
    }

    fn student(&self) -> [(&str, &str); 1] {
        [("cookie", self.student.as_str())]
    }
}

fn change(site: &Site, admin: &[(&str, &str)], sections: Value) -> Value {
    let response = site.write("PATCH", ADMIN, admin, json!({ "sections": sections }));

    assert_eq!(response.status(), 200);
    json_body(response)
}

fn lesson(site: &Site, viewers: &Viewers) -> String {
    let path = "/api/lessons/matematica/unidades";
    let reading = json_body(site.get(path, &cookie(&viewers.editor)));

    reading["lesson"]["id"]
        .as_str()
        .expect("lesson id")
        .to_owned()
}

fn headers(session: &Session) -> [(&str, &str); 2] {
    [
        ("cookie", session.cookies.as_str()),
        ("x-csrf-token", session.csrf.as_str()),
    ]
}

fn cookie(session: &Session) -> [(&str, &str); 1] {
    [("cookie", session.cookies.as_str())]
}

fn refused(response: Response, status: u16, code: &str, label: &str) {
    assert_eq!(response.status(), status, "{label}");
    assert_eq!(json_body(response)["error"]["code"], code, "{label}");
}
