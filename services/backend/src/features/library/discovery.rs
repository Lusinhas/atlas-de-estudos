use axum::{
    Json,
    extract::{RawQuery, State},
    http::StatusCode,
    response::IntoResponse,
};
use serde_json::json;
use worker::{Env, send};

use super::catalog;
use crate::{
    features::{
        bank::{cards, exams},
        study::{cards as lessons, tracks},
        writing::works::Collection,
    },
    platform::{
        http::{Reply, params::Params},
        store::Store,
    },
};

fn now() -> String {
    worker::js_sys::Date::new_0().to_iso_string().into()
}

#[send]
pub async fn health(State(env): State<Env>) -> axum::response::Response {
    let database = match Store::open(&env) {
        Ok(db) => db.one("SELECT 1 ready", &[]).await.is_ok(),
        Err(_) => false,
    };
    let storage = env.bucket("MEDIA").is_ok();
    let ok = database && storage;
    let status = if ok {
        StatusCode::OK
    } else {
        StatusCode::SERVICE_UNAVAILABLE
    };

    (
        status,
        Json(json!({
            "status": if ok { "ok" } else { "degraded" },
            "version": "1",
            "time": now(),
            "services": {
                "database": if database { "up" } else { "down" },
                "storage": if storage { "configured" } else { "missing" }
            }
        })),
    )
        .into_response()
}

#[send]
pub async fn search(State(env): State<Env>, RawQuery(raw): RawQuery) -> Reply {
    let db = Store::open(&env)?;
    let p = Params::new(raw.as_deref());
    let search = p.one("search").unwrap_or("").trim();

    if !(2..=160).contains(&search.chars().count()) {
        return Err(crate::platform::http::Error::input());
    }

    let page = (1, p.number("limit", 12, 20).unwrap_or(12));

    Ok(Json(json!({
        "query": search,
        "questions": cards::list(&db, &p, page).await?["items"],
        "lessons": lessons::list(&db, &p, page, false).await?["items"],
        "strategies": lessons::list(&db, &p, page, true).await?["items"],
        "essays": Collection::Essays.list(&db, &p, page).await?["items"]
    })))
}

#[send]
pub async fn dashboard(State(env): State<Env>) -> Reply {
    let db = Store::open(&env)?;
    let p = Params::default();
    let exams = exams::list(&db, &p, (1, 6)).await?;
    let questions = cards::list(&db, &p, (1, 6)).await?;
    let essays = Collection::Essays.list(&db, &p, (1, 6)).await?;
    let lessons = lessons::list(&db, &p, (1, 6), false).await?;
    let tracks = tracks::all(&db).await?;
    let (counts, areas) = catalog::summary(&db).await?;
    let first = |v: &serde_json::Value| v["items"].get(0).cloned();

    Ok(Json(json!({
        "counts": counts,
        "generatedAt": now(),
        "areas": areas,
        "recentEssays": essays["items"],
        "recentLessons": lessons["items"],
        "recentQuestions": questions["items"],
        "upcomingExams": exams["items"],
        "trainingTracks": tracks,
        "dailyPlan": {
            "essay": first(&essays),
            "lesson": first(&lessons),
            "questions": questions["items"],
            "training": tracks.first()
        }
    })))
}
