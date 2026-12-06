use axum::extract::{Request, State};
use axum::response::Response;
use serde_json::{Value, json};
use worker::Env;

use super::{access, registry};
use crate::platform::store::Db;
use crate::transport::request::{field, identifier, json_body, query};
use crate::transport::response::{Failure, Result, reply};

#[worker::send]
pub async fn create(State(env): State<Env>, req: Request) -> Result<Response> {
    let data = json_body(req, 8192).await?;
    let id = identifier(field(&data, "vaultId", 256)?)?;
    let hash = field(&data, "authHash", 64)?;

    if hash.len() != 64
        || !hash
            .bytes()
            .all(|c| c.is_ascii_hexdigit() && !c.is_ascii_uppercase())
    {
        return Err(Failure::input());
    }

    let db = Db::open(&env)?;
    let vault = db.sql(
        "INSERT INTO vaults(id,auth_hash,created_at,last_seen_at)
        VALUES (?,?,strftime('%Y-%m-%dT%H:%M:%fZ','now'),strftime('%Y-%m-%dT%H:%M:%fZ','now'))",
        &[json!(id), json!(hash)],
    )?;

    db.commit(vec![vault, registry::register(&db, id, &data["device"])?])
        .await?;

    Ok(reply(201, status(&db, id).await?))
}

#[worker::send]
pub async fn authenticate(State(env): State<Env>, req: Request) -> Result<Response> {
    let id = query(req.uri(), "vaultId");
    let headers = req.headers().clone();
    let id = match id {
        Some(id) => id,
        None => field(&json_body(req, 8192).await?, "vaultId", 256)?.to_owned(),
    };
    let db = Db::open(&env)?;
    access(&db, &headers, &id).await?;

    Ok(reply(200, status(&db, &id).await?))
}

#[worker::send]
pub async fn me(State(env): State<Env>, req: Request) -> Result<Response> {
    let id = query(req.uri(), "vaultId").ok_or_else(Failure::input)?;
    let db = Db::open(&env)?;
    access(&db, req.headers(), &id).await?;

    Ok(reply(200, status(&db, &id).await?))
}

#[worker::send]
pub async fn erase(State(env): State<Env>, req: Request) -> Result<Response> {
    let id = query(req.uri(), "vaultId").ok_or_else(Failure::input)?;
    let db = Db::open(&env)?;
    access(&db, req.headers(), &id).await?;

    let args = [json!(id)];

    db.commit(vec![
        db.sql(
            "UPDATE vaults SET deleted_at=strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE id=?",
            &args,
        )?,
        db.sql("DELETE FROM vault_records WHERE vault_id=?", &args)?,
        db.sql("DELETE FROM vault_devices WHERE vault_id=?", &args)?,
    ])
    .await?;

    Ok(reply(200, json!({ "ok": true })))
}

pub async fn status(db: &Db, id: &str) -> Result<Value> {
    let args = [json!(id)];
    let devices = db
        .rows(
            "SELECT device_id AS id, name, platform, last_seen_at AS lastSeenAt,
                    created_at AS createdAt
             FROM vault_devices
             WHERE vault_id = ?
             ORDER BY created_at, id",
            &args,
        )
        .await?;
    let recent = db
        .one(
            "SELECT max(server_updated_at) AS lastSyncAt
             FROM vault_records
             WHERE vault_id = ?",
            &args,
        )
        .await?;

    Ok(json!({
        "id": id,
        "vaultId": id,
        "devices": devices,
        "lastSyncAt": recent.as_ref().and_then(|row| row.get("lastSyncAt"))
    }))
}
