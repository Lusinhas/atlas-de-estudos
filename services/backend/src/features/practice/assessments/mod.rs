mod answers;
mod form;
mod grading;

pub use form::read;
pub use grading::grade;

fn changed() -> crate::transport::Error {
    crate::transport::Error(
        axum::http::StatusCode::CONFLICT,
        "ASSESSMENT_CHANGED",
        "A aferição mudou. Abra-a novamente.",
    )
}
