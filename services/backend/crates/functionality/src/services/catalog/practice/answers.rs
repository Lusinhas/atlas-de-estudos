use serde_json::{Value, json};

use atlas_interface::response::Failure;

pub(super) struct Answer<'a> {
    item: &'a Value,
    pub correct: bool,
}

pub(super) fn validate<'a>(
    form: &'a Value,
    submission: &Value,
) -> Result<Vec<Answer<'a>>, Failure> {
    let items = form["items"]
        .as_array()
        .ok_or_else(super::form::unavailable)?;
    let answers = submission["answers"]
        .as_array()
        .ok_or_else(Failure::input)?;
    let version = submission["version"].as_str().ok_or_else(Failure::input)?;

    if answers.len() != items.len() {
        return Err(Failure::input());
    }

    if form["version"] != version {
        return Err(super::form::changed());
    }

    let mut remaining: Vec<_> = items.iter().collect();
    let mut graded = Vec::with_capacity(answers.len());

    for answer in answers {
        let position = remaining
            .iter()
            .position(|item| item["id"] == answer["id"])
            .ok_or_else(Failure::input)?;
        let item = remaining.swap_remove(position);

        graded.push(Answer::grade(item, &answer["choice"])?);
    }

    Ok(graded)
}

impl<'a> Answer<'a> {
    fn grade(item: &'a Value, choice: &Value) -> Result<Self, Failure> {
        let choices = item["choices"].as_array().ok_or_else(Failure::input)?;
        let [letter] = choice.as_str().unwrap_or_default().as_bytes() else {
            return Err(Failure::input());
        };

        let index = letter.checked_sub(b'A').ok_or_else(Failure::input)?;

        if usize::from(index) >= choices.len() {
            return Err(Failure::input());
        }

        Ok(Self {
            item,
            correct: item["answer"] == *choice,
        })
    }

    pub fn feedback(&self, passed: bool) -> Value {
        let mut result = json!({ "id": self.item["id"], "correct": self.correct });

        if passed {
            result["answer"] = self.item["answer"].clone();

            if !self.item["explanation"].is_null() {
                result["explanation"] = self.item["explanation"].clone();
            }
        }

        result
    }
}
