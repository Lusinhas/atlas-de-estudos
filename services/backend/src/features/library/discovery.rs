use std::future::Future;

use axum::{
    Extension, Json,
    extract::{RawQuery, State},
};
use serde_json::{Value, json};
use worker::{Env, send};

use crate::{
    features::{
        bank::cards,
        sections::{
            Section::{self, Lessons, Questions, Training, Writing},
            Visibility,
        },
        study::cards as lessons,
        writing::works::Collection,
    },
    platform::store::Store,
    transport::{Reply, params::Params, response::Failure},
};

#[send]
pub async fn search(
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

    let page = (1, p.number("limit", 12, 20).unwrap_or(12));
    let essays = Collection::Essays.list(&db, &p, page);

    Ok(Json(json!({
        "query": search,
        "questions": items(view, Questions, cards::list(&db, &p, page)).await?,
        "lessons": items(view, Lessons, lessons::list(&db, &p, page, false)).await?,
        "strategies": items(view, Training, lessons::list(&db, &p, page, true)).await?,
        "essays": items(view, Writing, essays).await?
    })))
}

pub(super) async fn items(
    view: Visibility,
    section: Section,
    list: impl Future<Output = Result<Value, Failure>>,
) -> Result<Value, Failure> {
    if !view.shows(section) {
        return Ok(json!([]));
    }

    let mut page = list.await?;

    Ok(page["items"].take())
}
