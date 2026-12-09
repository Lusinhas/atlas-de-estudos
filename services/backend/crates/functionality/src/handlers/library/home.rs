use axum::{
    Extension, Json,
    extract::State,
    http::StatusCode,
    response::{IntoResponse, Response},
};
use serde_json::json;
use worker::{Env, send};

use crate::{
    models::library::Visibility,
    queries::catalog::summary as catalog,
    services::library::{health as probes, sections::redact},
};
use atlas_infrastructure::queries::Store;
use atlas_interface::models::{Failure, Reply};

#[send]
pub(crate) async fn read(
    State(env): State<Env>,
    Extension(view): Extension<Visibility>,
) -> Reply {
    let db = Store::open(&env)?;
    let [institutions, subjects, years, areas, totals] = catalog::overview(&db).await?;
    let mut totals = totals.into_iter().next().ok_or_else(Failure::missing)?;
    redact(&mut totals, view);

    Ok(Json(json!({
        "institutions": institutions,
        "subjects": subjects,
        "years": years,
        "areas": areas,
        "totals": totals
    })))
}

#[send]
pub(crate) async fn institutions(State(env): State<Env>) -> Reply {
    let items = catalog::institutions(&Store::open(&env)?).await?;

    Ok(Json(json!({ "items": items })))
}

#[send]
pub(crate) async fn health(State(env): State<Env>) -> Response {
    let database = probes::database(&env).await;
    let storage = probes::storage(&env).await;
    let failure = probes::failure(database, storage);
    let (code, status) = match failure {
        Some(_) => (StatusCode::SERVICE_UNAVAILABLE, "degraded"),
        None => (StatusCode::OK, "ok"),
    };

    let result = Json(json!({
        "status": status,
        "version": "1",
        "time": String::from(worker::js_sys::Date::new_0().to_iso_string()),
        "services": {
            "database": if database { "up" } else { "down" },
            "storage": storage.name(),
        }
    }));
    let mut response = (code, result).into_response();

    if let Some(dependency) = failure {
        response.extensions_mut().insert(dependency);
    }

    response
}
