use axum::{
    Json,
    extract::{OriginalUri, Path, RawQuery, State},
};
use worker::{Env, send};

use super::{cards, courses};
use crate::platform::{http::Reply, store::Store};

#[send]
pub async fn browse(
    State(env): State<Env>,
    OriginalUri(uri): OriginalUri,
    RawQuery(raw): RawQuery,
) -> Reply {
    let db = Store::open(&env)?;
    let p = crate::platform::http::params::Params::new(raw.as_deref());
    let strategy = uri.path().starts_with("/api/strategies");
    let mut result = cards::list(&db, &p, p.page()?, strategy).await?;

    result["facets"] = cards::facets(&db, strategy).await?;

    Ok(Json(result))
}

#[send]
pub async fn read(State(env): State<Env>, Path(id): Path<String>) -> Reply {
    Ok(Json(detail(&Store::open(&env)?, &id, None).await?))
}

#[send]
pub async fn permalink(
    State(env): State<Env>,
    Path((course, slug)): Path<(String, String)>,
) -> Reply {
    Ok(Json(
        detail(&Store::open(&env)?, &slug, Some(&course)).await?,
    ))
}

pub async fn detail(
    db: &Store,
    id: &str,
    course: Option<&str>,
) -> Result<serde_json::Value, crate::platform::http::Error> {
    let query = "SELECT l.*,r.content AS \"@content\",s.document AS \"@study\"
        FROM atlas_lesson l JOIN lessons r ON r.id=l.id
        LEFT JOIN lesson_studies s ON s.source_key IN (r.source_key,r.slug)
        WHERE (l.id=?1 OR l.slug=?1 OR l.urlSlug=?1) AND (?2='' OR l.courseSlug=?2)
        ORDER BY l.position LIMIT 1";
    let mut lesson = db.one(query, &[id, course.unwrap_or("")]).await?;
    let mut study = crate::platform::store::field(&mut lesson, "study");

    if let Some(map) = study.as_object_mut() {
        map.remove("assessment");
        map.remove("bankExamplesRevised");
    }

    let course =
        courses::detail(db, crate::platform::store::text(&lesson, "courseSlug"))
            .await?;
    let order = courses::sequence(&course);
    let pos = order
        .iter()
        .position(|(item, _)| item["id"] == lesson["id"]);
    let prev = pos.and_then(|n| n.checked_sub(1)).map(|n| order[n].0);
    let next = pos.and_then(|n| order.get(n + 1)).map(|entry| entry.0);
    let stage = pos.and_then(|n| order[n].1).map(|s| {
        crate::platform::store::object(
            s,
            &["id", "slug", "title", "position", "trackSlug"],
        )
    });
    let assets = crate::features::media::collect(db, &lesson).await?;

    Ok(serde_json::json!({
        "lesson": lesson,
        "study": study,
        "assets": assets,
        "next": next,
        "previous": prev,
        "stage": stage
    }))
}
