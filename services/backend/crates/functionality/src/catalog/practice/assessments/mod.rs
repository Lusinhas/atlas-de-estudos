mod answers;
mod form;
mod grading;

pub use form::read;
pub use grading::grade;

fn changed() -> atlas_interface::response::Failure {
    atlas_interface::response::Failure(
        409,
        "ASSESSMENT_CHANGED",
        "A aferição mudou. Abra-a novamente.",
    )
}
