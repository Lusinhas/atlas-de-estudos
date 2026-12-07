use axum::{
    Json,
    extract::{OriginalUri, Path, RawQuery, State},
};
use worker::{Env, send};

use super::{cards, courses};
use crate::platform::store::{Store, text};
use crate::transport::Reply;

#[send]
pub async fn browse(
    State(env): State<Env>,
    OriginalUri(uri): OriginalUri,
    RawQuery(raw): RawQuery,
) -> Reply {
    let db = Store::open(&env)?;
    let p = crate::transport::params::Params::new(raw.as_deref());
    let strategy = uri.path().starts_with("/api/strategies");
    let mut result = cards::list(&db, &p, p.page()?, strategy).await?;

    result["facets"] = crate::features::study::facets::lessons(&db, strategy).await?;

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
) -> Result<serde_json::Value, crate::transport::Error> {
    let query = r#"
        SELECT l.*, r.content AS "@content", s.document AS "@study"
        FROM atlas_lesson l
        JOIN lessons r ON r.id = l.id
        LEFT JOIN lesson_studies s ON s.source_key IN (r.source_key, r.slug)
        WHERE (l.id = ?1 OR l.slug = ?1 OR l.urlSlug = ?1)
            AND (?2 = '' OR l.courseSlug = ?2)
        ORDER BY l.position
        LIMIT 1
    "#;
    let mut lesson = db.one(query, &[id, course.unwrap_or("")]).await?;
    let mut study = crate::platform::store::field(&mut lesson, "study");

    if let Some(map) = study.as_object_mut() {
        map.retain(|key, _| {
            matches!(
                key.as_str(),
                "coursePosition"
                    | "courseTotal"
                    | "examples"
                    | "bankExamples"
                    | "unit"
                    | "fractionModel"
                    | "guided"
                    | "formulaGuide"
                    | "formulaRelation"
                    | "concept"
                    | "application"
            )
        });
    }

    let slug = text(&lesson, "courseSlug");
    let lesson_id = text(&lesson, "id");
    let navigation = if slug == cards::STRATEGY_COURSE {
        cards::strategy_navigation(db, lesson_id).await?
    } else {
        let course = courses::detail(db, slug).await?;
        courses::navigation(&course, lesson_id)
    };

    let assets = crate::features::media::collect(db, &lesson).await?;

    Ok(serde_json::json!({
        "lesson": lesson,
        "study": study,
        "assets": assets,
        "next": navigation.next,
        "previous": navigation.previous,
        "stage": navigation.stage
    }))
}
