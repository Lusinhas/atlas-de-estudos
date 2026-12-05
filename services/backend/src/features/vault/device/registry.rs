use axum::extract::{Path, Request, State};
use axum::response::Response;
use serde_json::{Value, json};
use worker::Env;

use super::{access, account};
use crate::platform::http::request::{field, identifier, json_body, query};
use crate::platform::http::response::{Failure, Result, reply};
use crate::platform::store::Db;

pub fn register(
    db: &Db,
    id: &str,
    device: &Value,
) -> Result<worker::D1PreparedStatement> {
    let device_id = identifier(field(device, "id", 256)?)?;
    let name = field(device, "name", 200)?;

    if !device["platform"].is_null() {
        field(device, "platform", 200)?;
    }

    db.sql(
        "INSERT INTO vault_devices (vault_id,device_id,name,platform,last_seen_at,
        created_at) SELECT id,?,?,?,strftime('%Y-%m-%dT%H:%M:%fZ','now'),strftime('%Y-%m-%dT%H:%M:%fZ','now')
        FROM vaults WHERE id=? AND deleted_at IS NULL ON CONFLICT(vault_id,device_id)
        DO UPDATE SET name=excluded.name,platform=excluded.platform,
        last_seen_at=excluded.last_seen_at",
        &[
            json!(device_id),
            json!(name),
            device["platform"].clone(),
            json!(id),
        ],
    )
}

#[worker::send]
pub async fn add(State(env): State<Env>, req: Request) -> Result<Response> {
    let headers = req.headers().clone();
    let data = json_body(req, 8192).await?;
    let id = identifier(field(&data, "vaultId", 256)?)?;
    let db = Db::open(&env)?;
    access(&db, &headers, id).await?;
    db.commit(vec![register(&db, id, &data["device"])?]).await?;

    Ok(reply(200, account::status(&db, id).await?))
}

#[worker::send]
pub async fn remove(
    State(env): State<Env>,
    Path(device): Path<String>,
    req: Request,
) -> Result<Response> {
    let id = query(req.uri(), "vaultId").ok_or_else(Failure::input)?;
    let db = Db::open(&env)?;
    access(&db, req.headers(), &id).await?;
    db.run(
        "DELETE FROM vault_devices WHERE vault_id=? AND device_id=?",
        &[json!(id), json!(device)],
    )
    .await?;

    Ok(reply(200, account::status(&db, &id).await?))
}

pub async fn linked(db: &Db, vault: &str, device: &str) -> Result<()> {
    let sql = "SELECT 1 FROM vault_devices WHERE vault_id=? AND device_id=?";

    if db.one(sql, &[json!(vault), json!(device)]).await?.is_none() {
        return Err(Failure(
            403,
            "DEVICE_REVOKED",
            "O aparelho foi desvinculado.",
        ));
    }

    Ok(())
}
