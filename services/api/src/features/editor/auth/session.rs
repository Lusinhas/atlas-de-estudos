use serde::Deserialize;
use serde_json::json;
use subtle::ConstantTimeEq;
use worker::{Env, Request, Response, Result};

use super::cookie::cookie;
use crate::platform::http::problem;

use crate::platform::input::{digest, epoch, instant, same_origin};

#[derive(Deserialize)]
pub struct Session {
    pub id: String,
    pub admin_id: String,
    pub username: String,
    pub expires_at: String,
    csrf_hash: String,
}

impl Session {
    pub fn payload(&self) -> serde_json::Value {
        json!({
            "admin": {"id": self.admin_id, "username": self.username},
            "expiresAt": self.expires_at,
        })
    }

    pub fn permits(&self, req: &Request, env: &Env) -> Result<bool> {
        if !same_origin(req, env)? {
            return Ok(false);
        }

        let Some(value) = req.headers().get("x-csrf-token")? else {
            return Ok(false);
        };

        Ok(value.len() <= 128
            && bool::from(digest(&value).as_bytes().ct_eq(self.csrf_hash.as_bytes())))
    }
}

pub async fn load(req: &Request, env: &Env) -> Result<Option<Session>> {
    let cookies = req.headers().get("cookie")?.unwrap_or_default();
    let mut matches = cookies.split(';').filter_map(|part| {
        let (name, value) = part.trim().split_once('=')?;
        (name == "atlas_admin_session").then_some(value)
    });
    let Some(token) = matches
        .next()
        .filter(|value| !value.is_empty() && value.len() <= 128)
    else {
        return Ok(None);
    };

    if matches.next().is_some() {
        return Ok(None);
    }

    env.d1("DB")?.prepare(
        "SELECT s.id,s.admin_id,u.username,s.expires_at,s.csrf_hash
         FROM admin_sessions s JOIN admin_users u ON u.id=s.admin_id
         WHERE s.token_hash=? AND s.expires_at>? AND s.revoked_at IS NULL AND u.disabled=0",
    ).bind(&[digest(token).into(), instant(epoch()).into()])?.first(None).await
}

pub async fn logout(req: &Request, env: &Env, session: &Session) -> Result<Response> {
    if !session.permits(req, env)? {
        return problem(403, "CSRF", "A autorização da operação expirou.");
    }

    let db = env.d1("DB")?;
    db.prepare(
        "UPDATE admin_sessions SET revoked_at=? WHERE id=? AND revoked_at IS NULL",
    )
    .bind(&[instant(epoch()).into(), session.id.clone().into()])?
    .run()
    .await?;

    let mut response = Response::from_json(&json!({"loggedOut": true}))?;
    for (name, extra) in [
        ("atlas_admin_session", "; HttpOnly"),
        ("atlas_admin_csrf", ""),
    ] {
        response
            .headers_mut()
            .append("Set-Cookie", &cookie(name, "", 0, extra, req, env)?)?;
    }

    Ok(response)
}
