use serde_json::{Value, json};

use atlas_interface::response::Failure;

use super::answers;

pub(crate) fn report(form: &Value, submission: &Value) -> Result<Value, Failure> {
    let answers = answers::validate(form, submission)?;
    let correct = answers.iter().filter(|answer| answer.correct).count();
    let passed = correct >= 2;

    let items: Vec<_> = answers
        .iter()
        .map(|answer| answer.feedback(passed))
        .collect();

    Ok(json!({
        "lessonId": form["lessonId"],
        "version": form["version"],
        "items": items,
        "correct": correct,
        "total": answers.len(),
        "passed": passed
    }))
}

#[cfg(test)]
#[path = "../../../../../../tests/assessment/grading.rs"]
mod tests;
