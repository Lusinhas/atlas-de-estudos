use serde_json::Value;
use unicode_normalization::UnicodeNormalization;

use atlas_infrastructure::queries::{field, text};
use unicode_normalization::char::is_combining_mark;

pub fn arrange(stages: &mut [Value], mut rows: Vec<Value>) -> Vec<Value> {
    let selected = rows.partition_point(|row| !row["sequence"].is_null());
    let mut remaining = rows.as_mut_slice();
    let mut count = selected;

    for stage in stages {
        let end = terminal(&remaining[..count], stage);
        let (lessons, rest) = remaining.split_at_mut(end);

        stage["lessons"] = lessons.iter_mut().map(lesson).collect();
        remaining = rest;
        count -= end;
    }

    remaining.iter_mut().map(lesson).collect()
}

fn terminal(rows: &[Value], stage: &Value) -> usize {
    let description = text(stage, "description").trim_end_matches('.');
    let title = description
        .strip_prefix("Etapa até ")
        .unwrap_or(description);

    if let Some(pos) = rows.iter().position(|row| row["title"] == title) {
        return pos + 1;
    }

    let slug = slug(title);

    if let Some(pos) = rows.iter().position(|row| row["urlSlug"] == slug) {
        let module = &rows[pos]["module"]["id"];
        let additions = rows[pos + 1..].iter().take_while(|row| {
            row["module"]["id"] == *module
                && row["stageIds"].as_array().is_some_and(Vec::is_empty)
        });

        return pos + 1 + additions.count();
    }

    let position = rows.iter().rposition(|row| {
        row["stageIds"]
            .as_array()
            .is_some_and(|ids| ids.contains(&stage["id"]))
    });
    position.map_or(0, |pos| pos + 1)
}

fn slug(title: &str) -> String {
    title
        .nfd()
        .filter(|&c| !is_combining_mark(c))
        .collect::<String>()
        .split(|c: char| !c.is_alphanumeric())
        .filter(|word| !word.is_empty())
        .map(str::to_lowercase)
        .collect::<Vec<_>>()
        .join("-")
}

fn lesson(row: &mut Value) -> Value {
    field(row, "stageIds");
    field(row, "sequence");
    row.take()
}
