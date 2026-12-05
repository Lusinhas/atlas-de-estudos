use crate::features::vault::identity::{self, Device, Vault};
use crate::platform::http::problem;
use crate::platform::input;
use serde::Deserialize;
use serde_json::json;
use worker::{Env, Request, Response, Result};

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
struct Create {
    #[serde(alias = "cofreId")]
    vault_id: String,
    #[serde(alias = "chaveDeAcesso")]
    auth_hash: String,
    #[serde(alias = "aparelho")]
    device: Device,
}

pub async fn create(mut req: Request, env: &Env) -> Result<Response> {
    let body: Create = match input::json(&mut req, 4096).await? {
        Ok(body) => body,
        Err(response) => return Ok(response),
    };
    if !identity::vault_id(&body.vault_id)
        || !identity::auth_hash(&body.auth_hash)
        || !body.device.valid()
    {
        return invalid();
    }

    let db = env.d1("DB")?;
    let now = input::instant(input::epoch());
    let insert = db.prepare(
        "INSERT INTO vaults(id,auth_hash,created_at,last_seen_at) VALUES(?1,?2,?3,?3)
         ON CONFLICT(id) DO NOTHING RETURNING id",
    ).bind(&[body.vault_id.clone().into(), body.auth_hash.clone().into(), now.clone().into()])?;
    let link = db.prepare(
        "INSERT INTO vault_devices(vault_id,device_id,name,platform,created_at,last_seen_at)
         SELECT ?1,?2,?3,?4,?5,?5 WHERE changes()=1
         ON CONFLICT(vault_id,device_id) DO NOTHING",
    ).bind(&[
        body.vault_id.clone().into(), body.device.id.into(), body.device.name.into(),
        body.device.platform.map(worker::wasm_bindgen::JsValue::from).unwrap_or(worker::wasm_bindgen::JsValue::NULL), now.into(),
    ])?;
    let result = db.batch(vec![insert, link]).await?;
    let created = match result.first() {
        Some(result) => !result.results::<serde_json::Value>()?.is_empty(),
        None => false,
    };

    let old = db.prepare(
        "SELECT id,auth_hash,created_at,last_seen_at,deleted_at FROM vaults WHERE id=?",
    ).bind(&[body.vault_id.clone().into()])?.first::<Vault>(None).await?;
    let Some(row) = old.filter(|row| identity::equal(&row.auth_hash, &body.auth_hash))
    else {
        return identity::unauthorized();
    };

    Ok(Response::from_json(&json!({
        "vaultId": body.vault_id, "created": created, "deletedAt": row.deleted_at,
    }))?
    .with_status(if created { 201 } else { 200 }))
}

fn invalid() -> Result<Response> {
    problem(400, "INVALID_INPUT", "Dados do cofre inválidos.")
}
