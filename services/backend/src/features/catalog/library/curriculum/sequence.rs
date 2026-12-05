use std::collections::HashMap;

use serde_json::Value;
use worker::{D1Database, Result};

use super::outline::Grade;
use crate::platform::database::{one, text};

pub(in crate::features::catalog::library) struct Neighbors {
    pub stage: Value,
    pub previous: Value,
    pub next: Value,
    pub position: usize,
    pub total: usize,
}

pub(in crate::features::catalog::library) async fn neighbors(
    db: &D1Database,
    course: &str,
    id: &str,
    grade: &Grade,
) -> Result<Option<Neighbors>> {
    let stage = grade
        .stages
        .iter()
        .find(|stage| members(stage).any(|lesson| lesson["id"] == id));
    let lesson_order: Vec<_> = if stage.is_some() {
        let editorial = one(
            db,
            "SELECT lessons AS data FROM course_study_orders WHERE course_slug=? AND json_valid(lessons)",
            &[text(course)],
        ).await?;
        let lessons: Vec<_> = grade.stages.iter().flat_map(members).collect();
        ordered(lessons, editorial.as_ref())
    } else {
        grade.complements.iter().collect()
    };
    let Some(position) = lesson_order.iter().position(|lesson| lesson["id"] == id)
    else {
        return Ok(None);
    };
    let previous = position
        .checked_sub(1)
        .and_then(|index| lesson_order.get(index));
    let next = lesson_order.get(position + 1);
    let mut stage = stage.cloned().unwrap_or(Value::Null);
    if let Some(record) = stage.as_object_mut() {
        record.remove("description");
        record.remove("lessons");
    }

    Ok(Some(Neighbors {
        stage,
        previous: previous.map_or(Value::Null, |lesson| (*lesson).clone()),
        next: next.map_or(Value::Null, |lesson| (*lesson).clone()),
        position: position + 1,
        total: lesson_order.len(),
    }))
}

fn members(stage: &Value) -> impl Iterator<Item = &Value> {
    stage["lessons"].as_array().into_iter().flatten()
}

fn ordered<'a>(
    mut lessons: Vec<&'a Value>,
    editorial: Option<&Value>,
) -> Vec<&'a Value> {
    let positions: HashMap<_, _> = editorial
        .and_then(Value::as_array)
        .into_iter()
        .flatten()
        .enumerate()
        .filter_map(|(index, slug)| Some((slug.as_str()?, index)))
        .collect();

    lessons.sort_by_key(|lesson| {
        lesson["slug"]
            .as_str()
            .and_then(|slug| positions.get(slug))
            .copied()
            .unwrap_or(usize::MAX)
    });

    lessons
}
