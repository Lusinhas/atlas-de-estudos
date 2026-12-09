use axum::{
    extract::{Path, Request, State},
    response::Response,
};
use serde_json::{Value, json};

use super::read;
use crate::queries::editor::records::detail::detail;
use crate::queries::editor::records::revision::{bump, guard};
use crate::queries::editor::records::statements;
use crate::services::accounts::access::authorize;
use atlas_infrastructure::queries::Db;
use atlas_interface::models::{Failure, Result};
use atlas_interface::services::json_body;
use worker::Env;

#[worker::send]
pub(crate) async fn hints(
    State(env): State<Env>,
    Path(id): Path<String>,
    req: Request,
) -> Result<Response> {
    let db = Db::open(&env)?;
    let admin = authorize(&db, &req, &env).await?;
    let section = read::resource(&req)?;
    let current = detail(&db, section, &id).await?;
    let data = json_body(req, 4096).await?;
    let hints = valid(&data)?;
    let condition = if data.get("revision").is_some() {
        guard(&db, section.name, &id, &current, &data)?
    } else {
        db.guard("SELECT 1 FROM questions WHERE id=?", &[json!(id)])?
    };

    db.commit(vec![
        condition,
        statements::hints(&db, hints, &id)?,
        bump(&db, "questions", &id)?,
        admin.audit(&db, "hints", "questions", &id)?,
    ])
    .await?;
    read::respond(&db, section, &id, 200).await
}

fn valid(data: &Value) -> Result<&[Value]> {
    data["hints"]
        .as_array()
        .filter(|h| {
            h.len() <= 2
                && h.iter()
                    .all(|v| v.as_str().is_some_and(|s| s.chars().count() <= 500))
        })
        .map(Vec::as_slice)
        .ok_or_else(Failure::input)
}
