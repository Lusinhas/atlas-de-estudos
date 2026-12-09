use std::collections::HashMap;

use axum::{
    Extension, Json,
    extract::{RawQuery, State},
};
use serde_json::{Value, json};
use worker::{Env, send};

use crate::{
    library::sections::{
        Section::{Lessons, Questions, Training, Writing},
        Visibility,
    },
    models::catalog::Collection,
    queries::catalog::{questions::cards, study::cards as lessons},
};
use atlas_infrastructure::data::batch::Shelf;
use atlas_infrastructure::data::store::Store;
use atlas_interface::{Reply, params::Params, response::Failure};

const AREAS: &str = "SELECT slug, name FROM areas";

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

    let limit = p.number("limit", 12, 20).unwrap_or(12);
    let [questions, lessons, strategies, essays, areas] =
        Shelf::fetch(&db, shelves(&p, view, limit), Some(AREAS)).await?;
    let names = named(&areas);

    Ok(Json(json!({
        "query": search,
        "questions": labelled(questions, &names, &["subject", "area"]),
        "lessons": labelled(lessons, &names, &["course", "category", "slug"]),
        "strategies": labelled(strategies, &names, &["course", "category", "slug"]),
        "essays": essays
    })))
}

fn shelves(p: &Params, view: Visibility, limit: u32) -> [Shelf; 4] {
    let essays = Collection::Essays;

    [
        Shelf::new(
            view.shows(Questions),
            "atlas_question",
            &cards::selection(p),
            cards::order(p),
            limit,
        ),
        Shelf::new(
            view.shows(Lessons),
            "atlas_lesson",
            &lessons::selection(p, false),
            lessons::ORDER,
            limit,
        ),
        Shelf::new(
            view.shows(Training),
            "atlas_lesson",
            &lessons::selection(p, true),
            lessons::ORDER,
            limit,
        ),
        Shelf::new(
            view.shows(Writing),
            essays.source().0,
            &essays.select(p),
            essays.order(p),
            limit,
        ),
    ]
}

fn named(rows: &[Value]) -> HashMap<String, Value> {
    rows.iter()
        .filter_map(|row| Some((row["slug"].as_str()?.to_owned(), row["name"].clone())))
        .collect()
}

fn labelled(items: Vec<Value>, names: &HashMap<String, Value>, path: &[&str]) -> Value {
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
