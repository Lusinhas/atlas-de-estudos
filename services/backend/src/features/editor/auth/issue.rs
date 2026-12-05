use base64::{Engine, engine::general_purpose::URL_SAFE_NO_PAD};
use serde_json::json;
use worker::{D1Database, D1PreparedStatement, Env, Error, Request, Response, Result};

use super::cookie::cookie;
use super::login::{User, denied};
use crate::platform::input;

const SESSION_AGE: u64 = 8 * 3600;

pub(in crate::features::editor) struct Grant {
    token: String,
    csrf: String,
    id: String,
    start: String,
    expiry: String,
}

impl Grant {
    pub fn new(now: u64) -> Result<Self> {
        Ok(Self {
            token: secret()?,
            csrf: secret()?,
            id: uuid::Uuid::new_v4().to_string(),
            start: input::instant(now),
            expiry: input::instant(now + SESSION_AGE * 1000),
        })
    }

    pub fn statement(
        &self,
        db: &D1Database,
        id: &str,
        hash: &str,
        receipt: &str,
    ) -> Result<D1PreparedStatement> {
        db.prepare(
            "INSERT INTO admin_sessions(id,admin_id,token_hash,csrf_hash,created_at,expires_at,last_used_at)
             SELECT ?1,id,?2,?3,?4,?5,?4 FROM admin_users
             WHERE id=?6 AND password_hash=?7 AND disabled=0
               AND (?8='' OR EXISTS(SELECT 1 FROM admin_audit_log WHERE id=?8))",
        ).bind(&[
            self.id.clone().into(), input::digest(&self.token).into(),
            input::digest(&self.csrf).into(), self.start.clone().into(), self.expiry.clone().into(),
            id.into(), hash.into(), receipt.into(),
        ])
    }

    pub fn response(
        &self,
        req: &Request,
        env: &Env,
        id: &str,
        username: &str,
    ) -> Result<Response> {
        let mut response = Response::from_json(&json!({
            "admin":{"id":id,"username":username},
            "expiresAt":self.expiry,"csrfToken":self.csrf,
        }))?;
        for (name, value, flags) in [
            ("atlas_admin_session", self.token.as_str(), "; HttpOnly"),
            ("atlas_admin_csrf", self.csrf.as_str(), ""),
        ] {
            response.headers_mut().append(
                "Set-Cookie",
                &cookie(name, value, SESSION_AGE, flags, req, env)?,
            )?;
        }

        Ok(response)
    }
}

pub(super) async fn issue(
    req: &Request,
    env: &Env,
    db: &D1Database,
    user: User,
    now: u64,
) -> Result<Response> {
    let grant = Grant::new(now)?;
    let Some(hash) = user.password_hash.as_deref() else {
        return denied();
    };
    let created = grant.statement(db, &user.id, hash, "")?.run().await?;
    if input::changes(&created)? != 1 {
        return denied();
    }

    grant.response(req, env, &user.id, &user.username)
}

fn secret() -> Result<String> {
    let mut bytes = [0; 32];
    getrandom::fill(&mut bytes)
        .map_err(|_| Error::RustError("entropy unavailable".into()))?;
    Ok(URL_SAFE_NO_PAD.encode(bytes))
}
