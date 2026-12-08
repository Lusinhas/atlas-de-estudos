use axum::{Extension, Json, extract::State};
use serde_json::{Value, json};
use worker::{Env, send};

use super::{catalog, discovery::items};
use crate::{
    features::{
        bank::{cards, exams},
        sections::{
            Section::{Exams, Lessons, Questions, Training, Writing},
            Visibility,
        },
        study::{cards as lessons, tracks},
        writing::works::Collection,
    },
    platform::store::Store,
    transport::{Reply, params::Params, response::Failure},
};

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
        let p = Params::default();
        let six = (1, 6);
        let tracks = if view.shows(Training) {
            tracks::all(db).await?
        } else {
            Vec::new()
        };

        Ok(Self {
            exams: items(view, Exams, exams::list(db, &p, six)).await?,
            questions: items(view, Questions, cards::list(db, &p, six)).await?,
            essays: items(view, Writing, Collection::Essays.list(db, &p, six)).await?,
            lessons: items(view, Lessons, lessons::list(db, &p, six, false)).await?,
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

fn now() -> String {
    worker::js_sys::Date::new_0().to_iso_string().into()
}
