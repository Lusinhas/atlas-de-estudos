use std::collections::BTreeSet;

#[derive(Clone, Copy, Debug, PartialEq)]
pub(crate) enum Role {
    Editor,
    Admin,
}

pub(crate) struct Route {
    pub method: &'static str,
    pub path: String,
    pub role: Role,
}

const COLLECTIONS: [&str; 9] = [
    "questions",
    "lessons",
    "exams",
    "essays",
    "institutions",
    "areas",
    "courses",
    "modules",
    "assets",
];

const SESSION: [&str; 3] = ["/api/admin/login", "/api/admin/me", "/api/admin/logout"];

const LITERAL: [(&str, &str, Role); 15] = [
    ("POST", "/api/admin/password", Role::Editor),
    ("GET", "/api/admin/export/plan", Role::Editor),
    ("GET", "/api/admin/export/{name}", Role::Editor),
    ("POST", "/api/admin/import", Role::Editor),
    ("GET", "/api/admin/audit", Role::Admin),
    ("PATCH", "/api/admin/questions/{id}/hints", Role::Editor),
    ("GET", "/api/admin/student-settings", Role::Admin),
    ("PATCH", "/api/admin/student-settings", Role::Admin),
    ("GET", "/api/admin/students", Role::Admin),
    ("POST", "/api/admin/students", Role::Admin),
    ("PATCH", "/api/admin/students/{id}", Role::Admin),
    ("GET", "/api/admin/sections", Role::Admin),
    ("PATCH", "/api/admin/sections", Role::Admin),
    ("GET", "/api/admin/site", Role::Admin),
    ("PATCH", "/api/admin/site", Role::Admin),
];

pub(crate) fn table() -> Vec<Route> {
    let mut routes: Vec<_> = LITERAL
        .iter()
        .map(|&(method, path, role)| Route {
            method,
            path: concrete(path),
            role,
        })
        .collect();

    for name in COLLECTIONS {
        for (method, suffix) in [
            ("GET", ""),
            ("POST", ""),
            ("GET", "/inexistente"),
            ("PUT", "/inexistente"),
            ("DELETE", "/inexistente?revision=antiga"),
            ("DELETE", ""),
        ] {
            routes.push(Route {
                method,
                path: format!("/api/admin/{name}{suffix}"),
                role: Role::Editor,
            });
        }
    }

    routes
}

pub(crate) fn listed() -> BTreeSet<(String, String)> {
    LITERAL
        .iter()
        .map(|(method, path, _)| ((*method).to_owned(), (*path).to_owned()))
        .collect()
}

pub(crate) fn exempt(path: &str) -> bool {
    SESSION.contains(&path)
}

pub(crate) fn expected_collections() -> BTreeSet<String> {
    COLLECTIONS.iter().map(|name| (*name).to_owned()).collect()
}

fn concrete(path: &str) -> String {
    path.replace("{name}", "inexistente.tar.gz")
        .replace("{id}", "inexistente")
}
