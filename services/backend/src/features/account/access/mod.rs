mod delegated;
mod identity;
pub(crate) mod origin;

use crate::platform::crypto::{equal, hash};
use crate::platform::store::Db;
use crate::transport::request::header;
use crate::transport::response::{Failure, Result};
use axum::extract::Request;
pub(crate) use identity::Identity;
use serde_json::json;

pub async fn authorize(db: &Db, req: &Request, env: &worker::Env) -> Result<Identity> {
    delegated::authorize(db, req, env, false).await
}

pub(crate) async fn authorize_admin(
    db: &Db,
    req: &Request,
    env: &worker::Env,
) -> Result<Identity> {
    delegated::authorize(db, req, env, true).await
}

pub(crate) async fn staff(db: &Db, req: &Request, env: &worker::Env) -> Result<bool> {
    delegated::staff(db, req, env).await
}

async fn legacy(
    db: &Db,
    req: &Request,
    env: &worker::Env,
    access_override: Option<bool>,
) -> Result<Identity> {
    let token = cookie(req, "atlas_admin_session");

    if token.is_empty() {
        return Err(Failure::denied());
    }

    let row = db
        .one(
            "SELECT s.id,s.admin_id,s.expires_at,s.csrf_hash,u.username
        FROM admin_sessions s JOIN admin_users u ON u.id=s.admin_id
        WHERE token_hash=? AND u.disabled=0 AND s.revoked_at IS NULL
        AND julianday(s.expires_at)>julianday('now')",
            &[json!(hash(token.as_bytes()))],
        )
        .await?
        .ok_or_else(Failure::denied)?;
    let csrf = cookie(req, "atlas_admin_csrf");
    let digest = row["csrf_hash"].as_str().unwrap_or("");
    let valid = equal(&hash(csrf.as_bytes()), digest);

    if req.method() != "GET" && req.method() != "HEAD" {
        origin::require(req, env)?;

        if !equal(
            &hash(header(req.headers(), "x-csrf-token").as_bytes()),
            digest,
        ) {
            return Err(Failure(
                403,
                "CSRF_INVALID",
                "O token de segurança é inválido.",
            ));
        }
    }

    Ok(Identity {
        id: row["admin_id"].clone(),
        role: "admin".into(),
        student: false,
        access_override,
        email_override: None,
        management: true,
        session: row["id"].as_str().unwrap().into(),
        username: row["username"].clone(),
        expires: row["expires_at"].clone(),
        csrf: if valid {
            csrf.to_owned()
        } else {
            String::new()
        },
    })
}

fn cookie<'a>(req: &'a Request, name: &str) -> &'a str {
    header(req.headers(), "cookie")
        .split(';')
        .filter_map(|part| part.trim().split_once('='))
        .find(|(k, _)| *k == name)
        .map(|(_, v)| v)
        .unwrap_or("")
}
