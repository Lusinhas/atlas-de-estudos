use axum::extract::{RawQuery, State};
use serde_json::json;

use crate::queries::notebook::offline::reviews;
use atlas_infrastructure::data::store;

#[worker::send]
pub(crate) async fn list(
    State(env): State<worker::Env>,
    RawQuery(raw): RawQuery,
) -> atlas_interface::Reply {
    let db = store::Store::open(&env)?;
    let p = atlas_interface::params::Params::new(raw.as_deref());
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
            let questions: Vec<_> = batch
                .iter()
                .map(|q| store::object(q, &["id", "title"]))
                .collect();

            items.push(json!({
                "skill": skill,
                "title": first["skillTitle"],
                "questions": questions
            }));
        }
    }

    Ok(axum::Json(json!({ "items": items })))
}
