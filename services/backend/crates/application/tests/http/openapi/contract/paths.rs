use std::collections::BTreeSet;

pub(super) fn published() -> BTreeSet<String> {
    let mut paths = [
        "health",
        "openapi.json",
        "catalog",
        "dashboard",
        "institutions",
        "search",
        "sections",
        "site",
        "site/icon/{key}",
        "assets/{key}",
        "assessments/{id}",
        "courses/{slug}",
        "reviews",
        "surprise-training/{course}",
        "essay-library",
        "questions/{id}/sequence",
    ]
    .map(|path| format!("/api/{path}"))
    .into_iter()
    .collect::<BTreeSet<_>>();

    for group in ["lessons", "strategies"] {
        paths.insert(format!("/api/{group}/{{course}}/{{slug}}"));
    }

    for group in [
        "lessons",
        "strategies",
        "exams",
        "questions",
        "essays",
        "models",
        "repertoires",
        "training",
        "simulations",
        "offline",
    ] {
        paths.insert(format!("/api/{group}"));
        paths.insert(format!("/api/{group}/{{id}}"));
    }

    paths
}
