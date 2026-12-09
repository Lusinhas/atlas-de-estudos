use serde_json::{Value, json};

use atlas_infrastructure::queries::object;
use atlas_infrastructure::queries::text;

pub(crate) fn arrange(stage: &Value, course: &Value, items: &[Value]) -> Vec<Value> {
    let found = course["stages"]
        .as_array()
        .into_iter()
        .flatten()
        .find(|s| s["id"] == stage["id"]);
    let originals: Vec<_> = items
        .iter()
        .filter(|item| item["stageId"] == stage["id"])
        .collect();
    let Some(selected) = found
        .and_then(|s| s["lessons"].as_array())
        .filter(|v| !v.is_empty())
    else {
        return originals.into_iter().cloned().collect();
    };
    let mut output = Vec::new();

    for lesson in selected {
        let existing = originals
            .iter()
            .find(|a| a["lesson"]["id"] == lesson["id"] && a["note"].is_null());
        let mut item =
            existing.map_or_else(|| supplemental(stage, lesson), |a| (*a).clone());

        item["position"] = json!(output.len());
        output.push(item);
    }

    for entry in originals {
        if entry["kind"] != "lesson" || !entry["note"].is_null() {
            let mut item = entry.clone();

            item["position"] = json!(output.len());
            output.push(item);
        }
    }

    output
}

fn supplemental(stage: &Value, lesson: &Value) -> Value {
    let id = format!("{}:{}", text(stage, "id"), text(lesson, "id"));
    let card = object(
        lesson,
        &[
            "id",
            "slug",
            "urlSlug",
            "courseSlug",
            "title",
            "kind",
            "readingMinutes",
        ],
    );
    json!({
        "id": id,
        "kind": "lesson",
        "lesson": card,
        "question": null,
        "essay": null,
        "note": null
    })
}
