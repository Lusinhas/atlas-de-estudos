mod answers;
mod form;
mod grading;

pub use form::read;
pub use grading::grade;

fn changed() -> crate::platform::http::Error {
    crate::platform::http::Error(
        axum::http::StatusCode::CONFLICT,
        "ASSESSMENT_CHANGED",
        "A aferição mudou. Abra-a novamente.",
    )
}
