use serde_json::{Value, json};

use atlas_infrastructure::queries::{Store, field, text};
use atlas_interface::models::Failure;

use super::courses;
use crate::{
    models::catalog::Navigation,
    queries::catalog::study::{
        cards::{STRATEGY_COURSE, strategy_sequence},
        lessons::lesson,
    },
    queries::library::assets,
};

const STUDY: [&str; 12] = [
    "check",
    "coursePosition",
    "courseTotal",
    "examples",
    "bankExamples",
    "unit",
    "fractionModel",
    "guided",
    "formulaGuide",
    "formulaRelation",
    "concept",
    "application",
];

pub(crate) async fn detail(
    db: &Store,
    id: &str,
    course: Option<&str>,
    strategy: Option<bool>,
) -> Result<Value, Failure> {
    let kind = strategy.map_or("", |only| if only { "strategy" } else { "lesson" });
    let bindings = [id, course.unwrap_or(""), kind, STRATEGY_COURSE];
    let mut lesson = lesson(db, &bindings).await?;
    let study = supplement(&mut lesson);
    let navigation = sequence(db, &lesson).await?;
    let assets = assets::collect(db, &lesson).await?;

    Ok(json!({
        "lesson": lesson,
        "study": study,
        "assets": assets,
        "next": navigation.next,
        "previous": navigation.previous,
        "stage": navigation.stage
    }))
}

fn supplement(lesson: &mut Value) -> Value {
    let mut study = field(lesson, "study");

    if let Some(map) = study.as_object_mut() {
        map.retain(|key, _| STUDY.contains(&key.as_str()));
    }

    study
}

async fn sequence(db: &Store, lesson: &Value) -> Result<Navigation, Failure> {
    let slug = text(lesson, "courseSlug");
    let id = text(lesson, "id");

    if slug == STRATEGY_COURSE {
        return strategy_navigation(db, id).await;
    }

    let course = courses::detail(db, slug).await?;

    Ok(courses::navigation(&course, id))
}

async fn strategy_navigation(db: &Store, id: &str) -> Result<Navigation, Failure> {
    let rows = strategy_sequence(db, id).await?;

    Ok(
        Navigation::find(id, rows.iter().map(|lesson| (lesson, None)))
            .unwrap_or_default(),
    )
}
