use axum::extract::{RawQuery, State};
use serde_json::json;

use atlas_infrastructure::data::store;

#[worker::send]
pub(super) async fn list(
    State(env): State<worker::Env>,
    RawQuery(raw): RawQuery,
) -> atlas_interface::Reply {
    let db = store::Store::open(&env)?;
    let p = atlas_interface::params::Params::new(raw.as_deref());
    let id = p.one("questionId").unwrap_or("");
    let candidates = db
        .rows(
            "SELECT q.id,q.title,s.slug skill,s.name skillTitle
        FROM atlas_question q JOIN subjects s ON s.slug=q._topic OR s.slug=q._subject
        JOIN atlas_simulation v ON v.id=q.id WHERE s.slug IN ('fracoes','porcentagem')
        AND (?1='' OR s.slug IN (SELECT _topic FROM atlas_question WHERE id=?1
            UNION SELECT _subject FROM atlas_question WHERE id=?1)) ORDER BY q.id",
            &[id],
        )
        .await?;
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
