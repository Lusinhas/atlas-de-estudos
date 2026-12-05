use crate::features::vault::identity::{self, Device};
use crate::platform::http::problem;
use crate::platform::input;
use serde::Deserialize;
use serde_json::json;
use worker::{D1Database, Request, Response, Result};

use super::status::Installed;

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
struct Attach {
    #[serde(alias = "cofreId")]
    vault_id: String,
    #[serde(alias = "aparelho")]
    device: Device,
}

pub async fn attach(mut req: Request, db: &D1Database, id: &str) -> Result<Response> {
    let body: Attach = match input::json(&mut req, 4096).await? {
        Ok(body) => body,
        Err(response) => return Ok(response),
    };
    if id != body.vault_id || !body.device.valid() {
        return invalid();
    }

    let now = input::instant(input::epoch());
    let saved = db.prepare(
        "INSERT INTO vault_devices(vault_id,device_id,name,platform,created_at,last_seen_at)
         SELECT ?1,?2,?3,?4,?5,?5 FROM vaults WHERE id=?1 AND deleted_at IS NULL
         ON CONFLICT(vault_id,device_id) DO UPDATE SET
             name=excluded.name,platform=excluded.platform,last_seen_at=excluded.last_seen_at
         RETURNING device_id AS id,name,platform,created_at AS createdAt,last_seen_at AS lastSeenAt",
    ).bind(&[
        id.into(), body.device.id.into(), body.device.name.into(),
        body.device.platform.map(worker::wasm_bindgen::JsValue::from).unwrap_or(worker::wasm_bindgen::JsValue::NULL), now.into(),
    ])?.first::<Installed>(None).await?;

    match saved {
        Some(device) => Response::from_json(&json!({"device": device})),
        None => identity::gone(),
    }
}

pub async fn detach(db: &D1Database, id: &str, device: &str) -> Result<Response> {
    if !identity::device_id(device) {
        return invalid();
    }

    let removed = db
        .prepare("DELETE FROM vault_devices WHERE vault_id=? AND device_id=?")
        .bind(&[id.into(), device.into()])?
        .run()
        .await?;
    Response::from_json(&json!({
        "vaultId": id, "deviceId": device, "removed": input::changes(&removed)? == 1,
    }))
}

pub async fn erase(db: &D1Database, id: &str) -> Result<Response> {
    db.batch(vec![
        db.prepare("UPDATE vaults SET deleted_at=coalesce(deleted_at,?) WHERE id=?")
            .bind(&[input::instant(input::epoch()).into(), id.into()])?,
        db.prepare("DELETE FROM vault_devices WHERE vault_id=?")
            .bind(&[id.into()])?,
        db.prepare("DELETE FROM vault_records WHERE vault_id=?")
            .bind(&[id.into()])?,
    ])
    .await?;
    Response::from_json(&json!({"vaultId": id, "deleted": true}))
}

fn invalid() -> Result<Response> {
    problem(400, "INVALID_INPUT", "Dados do cofre inválidos.")
}
