use axum::{Router, routing::get};

pub(crate) mod facets;
mod listing;
mod metadata;
mod reading;

pub use listing::{cards, exams};
pub use reading::{questions, sequence};

pub fn router() -> Router<worker::Env> {
    Router::new()
        .route("/api/questions", get(questions::browse))
        .route("/api/questions/{id}", get(questions::read))
        .route("/api/questions/{id}/sequence", get(sequence::read))
        .route("/api/exams", get(exams::browse))
        .route("/api/exams/{id}", get(exams::read))
}
