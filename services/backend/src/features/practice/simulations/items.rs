use axum::{
    Json,
    extract::{Path, RawQuery, State},
};
use serde_json::json;
use worker::{Env, send};

use crate::platform::{
    http::Reply,
    store::{Store, object},
};

#[send]
pub async fn draw(State(env): State<Env>, RawQuery(raw): RawQuery) -> Reply {
    let db = Store::open(&env)?;
    let p = crate::platform::http::params::Params::new(raw.as_deref());
    let count = p.number("count", 10, 60).map_err(|_| {
        crate::platform::http::Error(
            axum::http::StatusCode::BAD_REQUEST,
            "INVALID_COUNT",
            "Escolha de 1 a 60 questões.",
        )
    })?;
    let mut filter = crate::platform::store::Filter::default();
    filter.options(&p, "institution", "_board");
    filter.options(&p, "subject", "subjectSlug");

    let sql = format!(
        "SELECT * FROM atlas_simulation WHERE {} ORDER BY random() LIMIT {count}",
        filter.condition()
    );

    Ok(Json(
        json!({ "items": db.rows(&sql, &filter.bindings()).await? }),
    ))
}

#[send]
pub async fn read(State(env): State<Env>, Path(id): Path<String>) -> Reply {
    let db = Store::open(&env)?;
    let version = db
        .one("SELECT revision FROM atlas_simulation WHERE id=?", &[&id])
        .await?;
    let detail = crate::features::bank::questions::graded(&db, &id).await?;
    let mut result = object(&detail, &["id", "statement", "context", "assets"]);

    result["revision"] = version["revision"].clone();
    result["choices"] = json!(
        detail["choices"]
            .as_array()
            .into_iter()
            .flatten()
            .map(|c| object(c, &["letter", "content", "assetId"]))
            .collect::<Vec<_>>()
    );

    Ok(Json(result))
}
