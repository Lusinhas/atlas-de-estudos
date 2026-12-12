use axum::{
    Extension, Json,
    extract::{RawQuery, State},
};
use serde_json::json;
use worker::{Env, send};

use crate::{
    models::library::Visibility,
    queries::catalog::summary as catalog,
    queries::library::shelves,
    services::library::{
        discovery::{Highlights, labelled, named, now},
        sections::redact,
    },
};
use atlas_infrastructure::{queries::Store, services::batch::Shelf};
use atlas_interface::models::{Failure, Reply, params::Params};

#[send]
pub(crate) async fn dashboard(
    State(env): State<Env>,
    Extension(view): Extension<Visibility>,
) -> Reply {
    let db = Store::open(&env)?;
    let recent = Highlights::load(&db, view).await?;
    let plan = recent.plan();
    let (mut counts, areas) = catalog::summary(&db).await?;

    redact(&mut counts, view);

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

#[send]
pub(crate) async fn search(
    State(env): State<Env>,
    Extension(view): Extension<Visibility>,
    RawQuery(raw): RawQuery,
) -> Reply {
    let db = Store::open(&env)?;
    let p = Params::new(raw.as_deref());
    let search = p.one("search").unwrap_or("").trim();

    if !(2..=160).contains(&search.chars().count()) {
        return Err(Failure::input());
    }

    let limit = p.number("limit", 12, 20).unwrap_or(12);
    let found = shelves::results(&p, view, limit);
    let [questions, lessons, strategies, essays, areas] =
        Shelf::fetch(&db, found, Some(shelves::AREAS)).await?;
    let names = named(&areas);

    Ok(Json(json!({
        "query": search,
        "questions": labelled(questions, &names, &["subject", "area"]),
        "lessons": labelled(lessons, &names, &["course", "category", "slug"]),
        "strategies": labelled(strategies, &names, &["course", "category", "slug"]),
        "essays": essays
    })))
}
