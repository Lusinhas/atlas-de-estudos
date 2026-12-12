use axum::{Router, extract::DefaultBodyLimit, routing::get};
use worker::Env;

use crate::handlers::{
    catalog::{
        practice::{assessments, simulations},
        questions::{exams, items, sequence},
        study::{courses, lessons, tracks},
        writing::works,
    },
    library::{discovery, home, media, sections},
};
use crate::routes::notebook::public_routes;

pub fn bank() -> Router<Env> {
    Router::new()
        .route("/api/questions", get(items::browse))
        .route("/api/questions/{id}", get(items::read))
        .route("/api/questions/{id}/sequence", get(sequence::read))
        .route("/api/exams", get(exams::browse))
        .route("/api/exams/{id}", get(exams::read))
}

pub fn practice() -> Router<Env> {
    Router::new()
        .route(
            "/api/assessments/{id}",
            get(assessments::read)
                .post(assessments::grade)
                .layer(DefaultBodyLimit::max(4096)),
        )
        .route(
            "/api/simulations",
            get(simulations::draw)
                .post(simulations::grade)
                .layer(DefaultBodyLimit::max(20_000)),
        )
        .route("/api/simulations/{id}", get(simulations::read))
        .merge(public_routes())
}

pub fn study() -> Router<Env> {
    let mut router = Router::new();

    for prefix in ["lessons", "strategies"] {
        let base = format!("/api/{prefix}");
        router = router
            .route(&base, get(lessons::browse))
            .route(&format!("{base}/{{id}}"), get(lessons::read))
            .route(
                &format!("{base}/{{course}}/{{slug}}"),
                get(lessons::permalink),
            );
    }

    router
        .route("/api/courses/{slug}", get(courses::read))
        .route("/api/training", get(tracks::browse))
        .route("/api/training/{id}", get(tracks::read))
        .route("/api/surprise-training/{course}", get(tracks::surprise))
}

pub fn writing() -> Router<Env> {
    let mut router = Router::new();

    for path in ["essays", "models", "repertoires"] {
        let base = format!("/api/{path}");
        router = router
            .route(&base, get(works::browse))
            .route(&format!("{base}/{{id}}"), get(works::read));
    }

    router.route("/api/essay-library", get(works::library))
}

pub fn library() -> Router<Env> {
    Router::new()
        .route("/api/health", get(home::health))
        .route("/api/catalog", get(home::read))
        .route("/api/institutions", get(home::institutions))
        .route("/api/dashboard", get(discovery::dashboard))
        .route("/api/search", get(discovery::search))
}

pub fn media() -> Router<Env> {
    Router::new().route("/api/assets/{*key}", get(media::read))
}

pub fn sections() -> Router<Env> {
    Router::new()
        .route("/api/sections", get(sections::public))
        .route(
            "/api/admin/sections",
            get(sections::read).patch(sections::change),
        )
}
