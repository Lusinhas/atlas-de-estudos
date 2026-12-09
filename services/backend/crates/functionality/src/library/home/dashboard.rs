use axum::{Extension, Json, extract::State};
use serde_json::{Value, json};
use worker::{Env, send};

use super::catalog;
use crate::{
    library::sections::{
        Section::{Exams, Lessons, Questions, Training, Writing},
        Visibility,
    },
    models::catalog::Collection,
    queries::catalog::{
        exams,
        questions::cards,
        study::{cards as lessons, tracks},
    },
};
use atlas_infrastructure::{queries::Store, services::batch::Shelf};
use atlas_interface::models::{Failure, Reply, params::Params};

struct Highlights {
    exams: Value,
    questions: Value,
    essays: Value,
    lessons: Value,
    tracks: Vec<Value>,
}

#[send]
pub async fn read(
    State(env): State<Env>,
    Extension(view): Extension<Visibility>,
) -> Reply {
    let db = Store::open(&env)?;
    let recent = Highlights::load(&db, view).await?;
    let plan = recent.plan();
    let (mut counts, areas) = catalog::summary(&db).await?;

    catalog::redact(&mut counts, view);

    Ok(Json(json!({
        "counts": counts,
        "generatedAt": now(),
        "areas": areas,
        "recentEssays": recent.essays,
        "recentLessons": recent.lessons,
        "recentQuestions": recent.questions,
        "upcomingExams": recent.exams,
        "trainingTracks": recent.tracks,
        "dailyPlan": plan
    })))
}

impl Highlights {
    async fn load(db: &Store, view: Visibility) -> Result<Self, Failure> {
        let tracks = if view.shows(Training) {
            tracks::all(db).await?
        } else {
            Vec::new()
        };
        let [exams, questions, essays, lessons] =
            Shelf::fetch(db, shelves(view), None).await?;

        Ok(Self {
            exams: exams.into(),
            questions: questions.into(),
            essays: essays.into(),
            lessons: lessons.into(),
            tracks,
        })
    }

    fn plan(&self) -> Value {
        json!({
            "essay": self.essays.get(0),
            "lesson": self.lessons.get(0),
            "questions": self.questions,
            "training": self.tracks.first()
        })
    }
}

fn shelves(view: Visibility) -> [Shelf; 4] {
    let p = Params::default();
    let essays = Collection::Essays;
    let lessons_filter = lessons::selection(&p, false);

    [
        Shelf::new(
            view.shows(Exams),
            "atlas_exam_inventory",
            &exams::base(&p),
            exams::order(&p),
            6,
        ),
        Shelf::new(
            view.shows(Questions),
            "atlas_question",
            &cards::selection(&p),
            cards::order(&p),
            6,
        ),
        Shelf::new(
            view.shows(Writing),
            essays.source().0,
            &essays.select(&p),
            essays.order(&p),
            6,
        ),
        Shelf::new(
            view.shows(Lessons),
            "atlas_lesson",
            &lessons_filter,
            lessons::ORDER,
            6,
        ),
    ]
}

fn now() -> String {
    worker::js_sys::Date::new_0().to_iso_string().into()
}
