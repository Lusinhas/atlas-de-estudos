mod checks;
mod routes;
mod scan;

use std::collections::BTreeSet;

use checks::{allowed, guarded, refused, session_for};
use routes::{Role, table};

use crate::host::{Fixture, Site};
use crate::{contracts, roles};

const STUDENT_SESSION: &str = "atlas_student_session";

#[test]
fn the_table_lists_every_admin_route_of_the_router() {
    let declared: BTreeSet<_> = scan::declared()
        .into_iter()
        .filter(|(_, path)| !routes::exempt(path))
        .filter(|(_, path)| !path.starts_with("/api/admin/{"))
        .collect();

    assert_eq!(declared, routes::listed());
    assert_eq!(scan::collections(), routes::expected_collections());
}

#[test]
fn admin_routes_require_staff_when_sign_in_is_mandatory() {
    let (fixture, site) = Fixture::restricted(false);
    let student = site.settings.student.as_ref().unwrap();
    let editor = roles::panel(&site, &student.publisher, "editor");
    let admin = roles::panel(&site, &student.admin, "admin");
    let learner = format!("{STUDENT_SESSION}={}", student.session);

    for route in table() {
        refused(&site, &route, "", (401, "UNAUTHORIZED"));
        refused(&site, &route, &learner, (403, "FORBIDDEN"));

        if route.role == Role::Admin {
            refused(&site, &route, &editor.cookies, (403, "FORBIDDEN"));
        }

        allowed(&site, &route, session_for(&route, &editor, &admin));
        guarded(&site, &route, session_for(&route, &editor, &admin));
    }

    fixture.finish();
}

#[test]
fn admin_routes_require_the_editorial_session_when_reading_is_open() {
    let (fixture, site) = Fixture::access("0");
    let student = site.settings.student.as_ref().unwrap();
    let learner = format!("{STUDENT_SESSION}={}", student.session);
    let editorial = contracts::login(&site);

    for route in table() {
        visitors(&site, &route, &learner);
        allowed(&site, &route, &editorial);
        guarded(&site, &route, &editorial);
    }

    fixture.finish();
}

fn visitors(site: &Site, route: &routes::Route, learner: &str) {
    refused(site, route, "", (401, "UNAUTHORIZED"));
    refused(site, route, learner, (401, "UNAUTHORIZED"));
}
