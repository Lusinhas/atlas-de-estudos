use serde_json::{Value, json};

use atlas_infrastructure::data::store::Store;
use atlas_interface::response::Failure;

use super::stages::arrange;
use crate::{models::catalog::Navigation, queries::catalog::study::courses::course};

pub(crate) async fn detail(db: &Store, slug: &str) -> Result<Value, Failure> {
    let [courses, mut stages, rows] = course(db, slug).await?;
    let mut course = courses.into_iter().next().ok_or_else(Failure::missing)?;

    course["readingMinutes"] = json!(minutes(&rows));
    let complements = arrange(&mut stages, rows);

    Ok(json!({
        "course": course,
        "stages": stages,
        "complements": complements
    }))
}

pub(crate) fn minutes(lessons: &[Value]) -> i64 {
    lessons
        .iter()
        .filter_map(|lesson| lesson["readingMinutes"].as_i64())
        .sum()
}

pub fn navigation(course: &Value, id: &str) -> Navigation {
    let stages = course["stages"].as_array().into_iter().flatten();
    let sequence = stages.flat_map(|stage| {
        stage["lessons"]
            .as_array()
            .into_iter()
            .flatten()
            .map(move |lesson| (lesson, Some(stage)))
    });

    Navigation::find(id, sequence)
        .or_else(|| {
            let supplements = course["complements"].as_array().into_iter().flatten();
            Navigation::find(id, supplements.map(|lesson| (lesson, None)))
        })
        .unwrap_or_default()
}
