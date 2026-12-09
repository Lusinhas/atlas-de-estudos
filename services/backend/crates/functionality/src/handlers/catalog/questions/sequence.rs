use axum::{
    Json,
    extract::{Path, RawQuery, State},
};
use worker::{Env, send};

use atlas_infrastructure::queries::Store;
use atlas_interface::models::{Reply, params::Params};

use crate::{
    queries::catalog::questions::sequence::{booklet, listed},
    services::catalog::questions::located,
};

#[send]
pub async fn read(
    State(env): State<Env>,
    Path(id): Path<String>,
    RawQuery(raw): RawQuery,
) -> Reply {
    let db = Store::open(&env)?;
    let p = Params::new(raw.as_deref());
    let size = p.number("pageSize", 18, 100)?;

    let rows = match p.one("examId").filter(|exam| !exam.is_empty()) {
        Some(exam) => booklet(&db, exam, &id).await?,
        None => listed(&db, &p, &id).await?,
    };

    Ok(Json(located(&rows, &id, size)?))
}
