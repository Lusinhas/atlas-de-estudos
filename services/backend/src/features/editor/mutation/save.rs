use axum::extract::{Path, Request, State};
use axum::response::Response;
use serde_json::Value;
use worker::Env;

use super::statements;
use crate::features::account::authorize;
use crate::features::editor::records::read;
use crate::platform::http::request::{identifier, json_body};
use crate::platform::http::response::Result;
use crate::platform::store::Db;

#[worker::send]
pub async fn create(State(env): State<Env>, req: Request) -> Result<Response> {
    save(env, req, None).await
}

#[worker::send]
pub async fn edit(
    State(env): State<Env>,
    Path(id): Path<String>,
    req: Request,
) -> Result<Response> {
    save(env, req, Some(id)).await
}

async fn save(env: Env, req: Request, target: Option<String>) -> Result<Response> {
    let db = Db::open(&env)?;
    let admin = authorize(&db, &req, &env).await?;
    let section = read::resource(&req)?;

    let mut data = json_body(req, 96 * 1024).await?;
    normalize_solution(&mut data);

    let (id, previous) = match target {
        Some(id) => {
            identifier(&id)?;

            let previous = read::detail(&db, section, &id).await?;
            (id, Some(previous))
        }
        None => {
            let id = data["id"]
                .as_str()
                .map(str::to_owned)
                .unwrap_or_else(|| crate::platform::crypto::random(16));
            identifier(&id)?;
            (id, None)
        }
    };

    let (action, status) = if previous.is_some() {
        ("update", 200)
    } else {
        ("create", 201)
    };
    let mut batch = statements::prepare(&db, section, &id, &data, previous.as_ref())?;

    batch.push(admin.audit(&db, action, section.name, &id)?);
    db.commit(batch).await?;

    read::respond(&db, section, &id, status).await
}

fn normalize_solution(data: &mut Value) {
    if let Some(solution) = data.get("solution") {
        let solutions = match solution {
            Value::Null => Vec::new(),
            value => vec![value.clone()],
        };

        data["solutions"] = Value::Array(solutions);
    }
}
