use axum::{extract::State, response::Response};
use serde_json::json;
use worker::{Env, Response as WorkerResponse, Result};

use crate::platform::{
    database::value,
    http::{reply, timestamp},
};

#[worker::send]
pub(crate) async fn health(State(env): State<Env>) -> Response {
    reply(inspect(&env).await)
}

async fn inspect(env: &Env) -> Result<WorkerResponse> {
    let database = match env.d1("DB") {
        Ok(db) => value(&db, "SELECT '1' AS data", &[]).await.is_ok(),
        Err(_) => false,
    };
    let storage = env.bucket("MEDIA").is_ok();
    let status = if database && storage { 200 } else { 503 };

    Ok(WorkerResponse::from_json(&json!({
        "status": if status == 200 { "ok" } else { "degraded" },
        "time": timestamp(),
        "version": "1",
        "services": {
            "database": if database { "up" } else { "down" },
            "storage": if storage { "configured" } else { "unconfigured" }
        }
    }))?
    .with_status(status))
}
