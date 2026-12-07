use axum::{Router, routing::get};

pub mod facets;
pub mod reading;
pub mod training;

pub use reading::{cards, courses, lessons};
pub use training::tracks;

pub fn router() -> Router<worker::Env> {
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
