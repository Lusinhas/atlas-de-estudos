use serde_json::{Value, json};
use worker::{D1Database, Result};

use crate::features::catalog::library::curriculum::{authored, outline};

pub(super) async fn apply(
    db: &D1Database,
    track: &Value,
    stages: &mut [Value],
) -> Result<()> {
    let slug = track["slug"].as_str().unwrap_or_default();
    let Some(plan) = authored(slug) else {
        return Ok(());
    };
    let Some(course) = outline(db, slug).await? else {
        return Ok(());
    };
    let groups = course["stages"].as_array().into_iter().flatten();

    for (position, stage) in stages.iter_mut().enumerate() {
        if let Some(slug) = stage["slug"].as_str()
            && plan.contains_key(slug)
            && let Some(group) = groups.clone().find(|group| group["id"] == stage["id"])
        {
            replace_members(stage, group);
        }
        stage["position"] = json!(position);
    }
    Ok(())
}

fn replace_members(stage: &mut Value, group: &Value) {
    let members = group["lessons"].as_array().into_iter().flatten();
    let mut extras = stage["items"].as_array().cloned().unwrap_or_default();
    let mut items: Vec<_> = members
        .map(|lesson| {
            let existing = extras.iter().position(|item| {
                base_lesson(item) && item["lesson"]["id"] == lesson["id"]
            });
            existing
                .map(|position| extras.remove(position))
                .unwrap_or_else(|| item(stage, lesson))
        })
        .collect();
    items.extend(extras.into_iter().filter(|item| !base_lesson(item)));

    for (position, item) in items.iter_mut().enumerate() {
        item["position"] = json!(position);
    }
    stage["items"] = json!(items);
}

fn base_lesson(item: &Value) -> bool {
    item["kind"] == "lesson" && (item["note"].is_null() || item["note"] == "")
}

fn item(stage: &Value, lesson: &Value) -> Value {
    let id = format!(
        "{}:{}",
        stage["id"].as_str().unwrap_or_default(),
        lesson["id"].as_str().unwrap_or_default()
    );
    json!({
        "id": id, "kind":"lesson", "note":null, "essay":null, "question":null,
        "lesson": {
            "id":lesson["id"],"title":lesson["title"],"slug":lesson["slug"],
            "urlSlug":lesson["urlSlug"],"courseSlug":lesson["course"]["slug"],
            "readingMinutes":lesson["readingMinutes"],"kind":lesson["kind"]
        }
    })
}
