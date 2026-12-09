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
mod tests {
    use serde_json::{Value, json};

    use super::report;

    fn form() -> Value {
        json!({
            "lessonId": "lesson",
            "version": "v1",
            "items": [
                {
                    "id": "1",
                    "choices": ["a", "b"],
                    "answer": "A",
                    "explanation": "one"
                },
                {
                    "id": "2",
                    "choices": ["a", "b"],
                    "answer": "B"
                },
                {
                    "id": "3",
                    "choices": ["a", "b"],
                    "answer": "A"
                }
            ]
        })
    }

    fn submission(choices: [&str; 3]) -> Value {
        let answers = ["3", "2", "1"]
            .iter()
            .zip(choices)
            .map(|(id, choice)| {
                json!({
                    "id": id,
                    "choice": choice
                })
            })
            .collect::<Vec<_>>();

        json!({
            "version": "v1",
            "answers": answers
        })
    }

    #[test]
    fn answers_remain_in_submission_order_and_feedback_requires_a_pass() {
        let form = form();
        let result = report(&form, &submission(["A", "B", "B"])).unwrap();
        let items = result["items"].as_array().unwrap();

        assert_eq!(result["correct"], 2);
        assert_eq!(items[0]["id"], "3");
        assert_eq!(items[2]["explanation"], "one");
        assert!(items[0].get("explanation").is_none());

        let result = report(&form, &submission(["B", "B", "B"])).unwrap();
        let items = result["items"].as_array().unwrap();

        assert_eq!(result["passed"], false);
        assert!(items.iter().all(|item| item.get("answer").is_none()));
        assert!(items.iter().all(|item| item.get("explanation").is_none()));
    }

    #[test]
    fn grades_require_current_version_unique_items_and_valid_choices() {
        let form = form();
        let mut answers = submission(["A", "A", "A"]);

        answers["answers"][0]["id"] = json!("2");

        assert_eq!(report(&form, &answers).unwrap_err().0, 400);

        for choice in ["C", "", "Ç", "@", "AB"] {
            let attempt = submission([choice, "A", "A"]);

            assert_eq!(report(&form, &attempt).unwrap_err().0, 400);
        }

        answers["version"] = json!("v0");

        assert_eq!(report(&form, &answers).unwrap_err().0, 409);
    }
}
