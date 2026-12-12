use axum::{
    Json,
    extract::{RawQuery, State},
};
use serde_json::json;

use crate::queries::notebook::offline::reviews;
use atlas_infrastructure::queries::{Store, object};
use atlas_interface::models::Reply;
use atlas_interface::models::params::Params;
use worker::Env;

#[worker::send]
pub(crate) async fn list(State(env): State<Env>, RawQuery(raw): RawQuery) -> Reply {
    let db = Store::open(&env)?;
    let p = Params::new(raw.as_deref());
    let id = p.one("questionId").unwrap_or("");
    let candidates = reviews::candidates(&db, id).await?;
    let mut items = Vec::new();

    for skill in ["fracoes", "porcentagem"] {
        let batch: Vec<_> = candidates
            .iter()
            .filter(|x| x["skill"] == skill)
            .take(12)
            .collect();

        if let Some(first) = batch.first() {
            let questions: Vec<_> =
                batch.iter().map(|q| object(q, &["id", "title"])).collect();

            items.push(json!({
                "skill": skill,
                "title": first["skillTitle"],
                "questions": questions
            }));
        }
    }

    Ok(Json(json!({ "items": items })))
}
