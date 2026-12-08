mod answers;
mod form;
mod grading;

pub use form::read;
pub use grading::grade;

fn changed() -> crate::transport::response::Failure {
    crate::transport::response::Failure(
        409,
        "ASSESSMENT_CHANGED",
        "A aferição mudou. Abra-a novamente.",
    )
}
