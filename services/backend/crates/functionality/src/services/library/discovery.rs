use std::collections::HashMap;

use serde_json::{Value, json};

use crate::{
    models::library::{Section::Training, Visibility},
    queries::{catalog::study::tracks, library::shelves},
};
use atlas_infrastructure::{queries::Store, services::batch::Shelf};
use atlas_interface::models::Failure;
use worker::js_sys::Date;

pub(crate) struct Highlights {
    pub(crate) exams: Value,
    pub(crate) questions: Value,
    pub(crate) essays: Value,
    pub(crate) lessons: Value,
    pub(crate) tracks: Vec<Value>,
}

impl Highlights {
    pub(crate) async fn load(db: &Store, view: Visibility) -> Result<Self, Failure> {
        let tracks = if view.shows(Training) {
            tracks::all(db).await?
        } else {
            Vec::new()
        };
        let [exams, questions, essays, lessons] =
            Shelf::fetch(db, shelves::highlights(view), None).await?;

        Ok(Self {
            exams: exams.into(),
            questions: questions.into(),
            essays: essays.into(),
            lessons: lessons.into(),
            tracks,
        })
    }

    pub(crate) fn plan(&self) -> Value {
        json!({
            "essay": self.essays.get(0),
            "lesson": self.lessons.get(0),
            "questions": self.questions,
            "training": self.tracks.first()
        })
    }
}

pub(crate) fn named(rows: &[Value]) -> HashMap<String, Value> {
    rows.iter()
        .filter_map(|row| Some((row["slug"].as_str()?.to_owned(), row["name"].clone())))
        .collect()
}

pub(crate) fn labelled(
    items: Vec<Value>,
    names: &HashMap<String, Value>,
    path: &[&str],
) -> Value {
    let labelled: Vec<Value> = items
        .into_iter()
        .map(|mut item| {
            let slug = path.iter().fold(&item, |value, key| &value[key]);
            let area = slug.as_str().map(|slug| {
                let name = names.get(slug).cloned().unwrap_or_else(|| json!(slug));

                json!({ "slug": slug, "name": name })
            });

            item["area"] = area.unwrap_or(Value::Null);
            item
        })
        .collect();

    Value::from(labelled)
}

pub(crate) fn now() -> String {
    Date::new_0().to_iso_string().into()
}
