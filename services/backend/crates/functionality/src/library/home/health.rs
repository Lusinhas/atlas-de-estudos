use axum::{
    Json,
    extract::State,
    http::StatusCode,
    response::{IntoResponse, Response},
};
use serde_json::json;
use worker::{Env, send};

use atlas_infrastructure::{queries::Store, services::monitoring::Dependency};

#[derive(Clone, Copy)]
enum Storage {
    Configured,
    Missing,
    Down,
}

#[send]
pub(super) async fn read(State(env): State<Env>) -> Response {
    let database = database(&env).await;
    let storage = storage(&env).await;
    let failure = match (database, storage) {
        (true, Storage::Configured) => None,
        (true, _) => Some(Dependency::Storage),
        (false, Storage::Configured) => Some(Dependency::Database),
        (false, _) => Some(Dependency::DatabaseAndStorage),
    };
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

async fn database(env: &Env) -> bool {
    let Ok(db) = Store::open(env) else {
        return false;
    };

    db.one("SELECT id FROM student_settings WHERE id=1", &[])
        .await
        .is_ok()
}

async fn storage(env: &Env) -> Storage {
    let Ok(bucket) = env.bucket("MEDIA") else {
        return Storage::Missing;
    };

    match bucket.head("__atlas_health__").await {
        Ok(_) => Storage::Configured,
        Err(_) => Storage::Down,
    }
}

impl Storage {
    fn name(self) -> &'static str {
        match self {
            Self::Configured => "configured",
            Self::Missing => "missing",
            Self::Down => "down",
        }
    }
}
