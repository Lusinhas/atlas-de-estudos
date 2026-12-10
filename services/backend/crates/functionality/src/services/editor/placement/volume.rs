use serde_json::{Value, json};
use std::collections::{BTreeMap, BTreeSet};

use super::plan::Plan;
use crate::models::editor::archive::Table;

#[derive(Default)]
pub struct Placement {
    pub(super) orders: BTreeMap<String, String>,
    pub(super) courses: BTreeMap<String, String>,
    pub(super) modules: BTreeSet<String>,
    pub(super) drafts: usize,
    disciplines: Vec<Value>,
    stages: Vec<String>,
}

impl Placement {
    pub fn observe(&mut self, table: Table, row: &Value) {
        match table.name {
            "course_study_orders" => self.order(row),
            "courses" => self.course(row),
            "modules" => self.modules.extend(text(row, "id").map(str::to_owned)),
            _ => {}
        }
    }

    pub fn receipt(&self) -> Value {
        json!({
            "createdCourses": self.disciplines,
            "createdModules": self.stages,
            "draftLessons": self.drafts
        })
    }

    pub(super) fn record(&mut self, plan: &Plan) {
        for course in &plan.courses {
            let created = json!({
                "id": course["id"],
                "title": course["title"]
            });

            self.disciplines.push(created);
        }

        let stages = plan.modules.iter().filter_map(|module| text(module, "id"));

        self.stages.extend(stages.map(str::to_owned));
    }

    fn order(&mut self, row: &Value) {
        let Some(course) = text(row, "course_slug") else {
            return;
        };
        let slugs = row["lessons"]
            .as_str()
            .and_then(|list| serde_json::from_str::<Vec<Value>>(list).ok())
            .unwrap_or_default();

        for slug in slugs.iter().filter_map(Value::as_str) {
            self.orders
                .entry(slug.to_owned())
                .or_insert_with(|| course.to_owned());
        }
    }

    fn course(&mut self, row: &Value) {
        if let (Some(slug), Some(id)) = (text(row, "slug"), text(row, "id")) {
            self.courses.insert(slug.to_owned(), id.to_owned());
        }
    }
}

pub(super) fn text<'a>(row: &'a Value, key: &str) -> Option<&'a str> {
    row[key].as_str().filter(|value| !value.is_empty())
}
