use axum::{
    Json,
    extract::{OriginalUri, Path, RawQuery, State},
    http::Uri,
};
use serde_json::{Value, json};
use worker::{Env, send};

use super::{Navigation, cards, courses};
use atlas_infrastructure::data::{
    cache::Catalog,
    store::{Store, text},
};
use atlas_interface::{Reply, response::Failure};

const DETAIL: &str = r#"
    SELECT l.*, r.content AS "@content", s.document AS "@study"
    FROM atlas_lesson l
    JOIN lessons r ON r.id = l.id
    LEFT JOIN atlas_lesson_study s ON s.lessonId = l.id
    WHERE (l.id = ?1 OR l.slug = ?1 OR l.urlSlug = ?1)
        AND (?2 = '' OR l.courseSlug = ?2)
        AND (?3 = '' OR (l.courseSlug = ?4) = (?3 = 'strategy'))
    ORDER BY l.position
    LIMIT 1
"#;

const STUDY: [&str; 12] = [
    "check",
    "coursePosition",
    "courseTotal",
    "examples",
    "bankExamples",
    "unit",
    "fractionModel",
    "guided",
    "formulaGuide",
    "formulaRelation",
    "concept",
    "application",
];

static LESSONS: Catalog = Catalog::new();

static STRATEGIES: Catalog = Catalog::new();

#[send]
pub async fn browse(
    State(env): State<Env>,
    OriginalUri(uri): OriginalUri,
    RawQuery(raw): RawQuery,
) -> Reply {
    let db = Store::open(&env)?;
    let p = atlas_interface::params::Params::new(raw.as_deref());
    let strategy = strategies(&uri);
    let mut result = cards::list(&db, &p, p.page()?, strategy).await?;

    let memo = if strategy { &STRATEGIES } else { &LESSONS };

    result["facets"] = memo
        .read(&db, || {
            crate::catalog::study::facets::lessons(&db, strategy)
        })
        .await?;

    Ok(Json(result))
}

#[send]
pub async fn read(
    State(env): State<Env>,
    OriginalUri(uri): OriginalUri,
    Path(id): Path<String>,
) -> Reply {
    let scope = Some(strategies(&uri));

    Ok(Json(detail(&Store::open(&env)?, &id, None, scope).await?))
}

#[send]
pub async fn permalink(
    State(env): State<Env>,
    OriginalUri(uri): OriginalUri,
    Path((course, slug)): Path<(String, String)>,
) -> Reply {
    let scope = Some(strategies(&uri));

    Ok(Json(
        detail(&Store::open(&env)?, &slug, Some(&course), scope).await?,
    ))
}

fn strategies(uri: &Uri) -> bool {
    uri.path().starts_with("/api/strategies")
}

pub async fn detail(
    db: &Store,
    id: &str,
    course: Option<&str>,
    strategy: Option<bool>,
) -> Result<Value, Failure> {
    let kind = strategy.map_or("", |only| if only { "strategy" } else { "lesson" });
    let bindings = [id, course.unwrap_or(""), kind, cards::STRATEGY_COURSE];
    let mut lesson = db.one(DETAIL, &bindings).await?;
    let study = supplement(&mut lesson);
    let navigation = sequence(db, &lesson).await?;
    let assets = crate::library::media::collect(db, &lesson).await?;

    Ok(json!({
        "lesson": lesson,
        "study": study,
        "assets": assets,
        "next": navigation.next,
        "previous": navigation.previous,
        "stage": navigation.stage
    }))
}

fn supplement(lesson: &mut Value) -> Value {
    let mut study = atlas_infrastructure::data::store::field(lesson, "study");

    if let Some(map) = study.as_object_mut() {
        map.retain(|key, _| STUDY.contains(&key.as_str()));
    }

    study
}

async fn sequence(db: &Store, lesson: &Value) -> Result<Navigation, Failure> {
    let slug = text(lesson, "courseSlug");
    let id = text(lesson, "id");

    if slug == cards::STRATEGY_COURSE {
        return cards::strategy_navigation(db, id).await;
    }

    let course = courses::detail(db, slug).await?;

    Ok(courses::navigation(&course, id))
}
