use axum::{
    Json,
    extract::{Path, RawQuery, State},
};
use worker::{Env, send};

use atlas_infrastructure::{queries::Store, services::cache::Catalog};
use atlas_interface::models::{Failure, Reply, params::Params};

use crate::{
    queries::catalog::{exams::detail, facets},
    services::catalog::{
        exams::list,
        questions::{apply_variant, exam as metadata},
    },
};

static FACETS: Catalog = Catalog::new();

#[send]
pub async fn browse(State(env): State<Env>, RawQuery(raw): RawQuery) -> Reply {
    let db = Store::open(&env)?;
    let p = Params::new(raw.as_deref());
    let mut answer = list(&db, &p, p.page()?).await?;

    answer["facets"] = FACETS.read(&db, || facets::exams(&db)).await?;

    Ok(Json(answer))
}

#[send]
pub async fn read(
    State(env): State<Env>,
    Path(id): Path<String>,
    RawQuery(raw): RawQuery,
) -> Reply {
    let db = Store::open(&env)?;
    let (page, size) = Params::new(raw.as_deref()).page()?;
    let [exams, mut items] = detail(&db, &id, page, size).await?;
    let mut exam = exams.into_iter().next().ok_or_else(Failure::missing)?;
    exam["metadata"] = metadata(&exam["metadata"]);

    for row in &mut items {
        apply_variant(row);
    }

    Ok(Json(serde_json::json!({
        "questions": {
            "items": items,
            "total": exam["questionCount"],
            "page": page,
            "pageSize": size
        },
        "exam": exam
    })))
}
