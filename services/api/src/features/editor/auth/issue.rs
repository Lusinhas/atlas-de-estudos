use super::{
    cookie::cookie,
    login::{User, denied},
};
use crate::platform::input;
use base64::{Engine, engine::general_purpose::URL_SAFE_NO_PAD};
use serde_json::json;
use uuid::Uuid;
use worker::{D1Database, Env, Error, Request, Response, Result};

const SESSION_AGE: u64 = 8 * 3600;

pub(super) async fn issue(
    req: &Request,
    env: &Env,
    db: &D1Database,
    user: User,
    now: u64,
) -> Result<Response> {
    let token = secret()?;
    let csrf = secret()?;
    let start = input::instant(now);
    let expiry = input::instant(now + SESSION_AGE * 1000);

    let created = db.prepare(
        "INSERT INTO admin_sessions(id,admin_id,token_hash,csrf_hash,created_at,expires_at,last_used_at)
         SELECT ?,id,?,?,?,?,? FROM admin_users WHERE id=? AND password_hash=? AND disabled=0",
    ).bind(&[
        Uuid::new_v4().to_string().into(), input::digest(&token).into(),
        input::digest(&csrf).into(), start.clone().into(), expiry.clone().into(),
        start.into(), user.id.clone().into(), user.password_hash.unwrap_or_default().into(),
    ])?.run().await?;

    if input::changes(&created)? != 1 {
        return denied();
    }

    let mut response = Response::from_json(&json!({
        "admin": {"id": user.id, "username": user.username},
        "expiresAt": expiry,
        "csrfToken": csrf,
    }))?;
    response.headers_mut().append(
        "Set-Cookie",
        &cookie(
            "atlas_admin_session",
            &token,
            SESSION_AGE,
            "; HttpOnly",
            req,
            env,
        )?,
    )?;
    response.headers_mut().append(
        "Set-Cookie",
        &cookie("atlas_admin_csrf", &csrf, SESSION_AGE, "", req, env)?,
    )?;

    Ok(response)
}

fn secret() -> Result<String> {
    let mut bytes = [0; 32];
    getrandom::fill(&mut bytes)
        .map_err(|_| Error::RustError("entropy unavailable".into()))?;
    Ok(URL_SAFE_NO_PAD.encode(bytes))
}
