use std::result::Result as StdResult;

use serde::Deserialize;
use worker::{Env, Request, Response, Result};

use super::shape::{equal, vault_id};
use crate::platform::{http::problem, input::digest};

#[derive(Deserialize)]
pub struct Vault {
    pub id: String,
    pub auth_hash: String,
    pub created_at: String,
    pub last_seen_at: String,
    pub deleted_at: Option<String>,
}

pub async fn authenticate(
    req: &Request,
    env: &Env,
) -> Result<StdResult<Vault, Response>> {
    let query = req.url()?;
    let mut ids = query.query_pairs().filter(|(key, _)| key == "cofreId");
    let id = ids.next().map(|(_, value)| value.into_owned());
    let auth = req.headers().get("authorization")?.unwrap_or_default();
    let token = auth
        .strip_prefix("Bearer ")
        .filter(|value| (16..=256).contains(&value.len()));

    let (Some(id), Some(token)) = (id, token) else {
        return Ok(Err(unauthorized()?));
    };

    if !vault_id(&id) || ids.next().is_some() {
        return Ok(Err(unauthorized()?));
    }

    let vault = env.d1("DB")?.prepare(
        "SELECT id,auth_hash,created_at,last_seen_at,deleted_at FROM vaults WHERE id=?",
    ).bind(&[id.into()])?.first::<Vault>(None).await?;
    let Some(vault) = vault.filter(|row| equal(&digest(token), &row.auth_hash)) else {
        return Ok(Err(unauthorized()?));
    };

    if vault.deleted_at.is_some() {
        return Ok(Err(gone()?));
    }

    Ok(Ok(vault))
}

pub fn unauthorized() -> Result<Response> {
    problem(401, "UNAUTHORIZED", "Acesso ao cofre recusado.")
}

pub fn gone() -> Result<Response> {
    problem(410, "VAULT_GONE", "Este cofre foi excluído.")
}
