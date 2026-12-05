use argon2::{Argon2, PasswordHash, PasswordVerifier};
use serde::Deserialize;
use worker::{D1Database, Env, Request, Response, Result};

use super::issue::issue;
use crate::platform::{http::problem, input};

#[derive(Deserialize)]
#[serde(deny_unknown_fields)]
struct Credentials {
    username: String,
    password: String,
}

#[derive(Deserialize)]
pub(super) struct User {
    pub id: String,
    pub username: String,
    pub password_hash: Option<String>,
}

pub async fn login(mut req: Request, env: &Env) -> Result<Response> {
    if !input::same_origin(&req, env)? {
        return problem(403, "ORIGIN", "Origem da requisição inválida.");
    }

    let credentials: Credentials = match input::json(&mut req, 4_096).await? {
        Ok(value) => value,
        Err(response) => return Ok(response),
    };
    let username = credentials.username.trim().to_ascii_lowercase();
    if username.is_empty() || username.len() > 120 || credentials.password.len() > 1024
    {
        return denied();
    }

    let db = env.d1("DB")?;
    let address = req
        .headers()
        .get("cf-connecting-ip")?
        .unwrap_or_else(|| "local".into());
    let now = input::epoch();
    if limited(&db, &address, now).await? {
        return problem(
            429,
            "RATE_LIMIT",
            "Aguarde antes de tentar entrar novamente.",
        );
    }

    let user: Option<User> = db.prepare(
        "SELECT id,username,password_hash FROM admin_users WHERE username=? AND disabled=0",
    ).bind(&[username.into()])?.first(None).await?;
    let candidate = user
        .as_ref()
        .and_then(|value| value.password_hash.as_deref());
    let valid = verify(candidate.unwrap_or(DUMMY), credentials.password.as_bytes());
    let Some(user) = user.filter(|value| valid && value.password_hash.is_some()) else {
        return denied();
    };

    issue(&req, env, &db, user, now).await
}

pub(in crate::features::editor) async fn limited(
    db: &D1Database,
    address: &str,
    now: u64,
) -> Result<bool> {
    let window = now / (15 * 60_000);
    let hit = db.prepare(
        "INSERT INTO admin_login_limits(actor,window_start,attempts) VALUES(?1,?2,1)
         ON CONFLICT(actor) DO UPDATE SET attempts=CASE WHEN window_start=?2
           THEN min(attempts+1, 100) ELSE 1 END, window_start=?2 RETURNING attempts",
    ).bind(&[input::digest(address).into(), (window as f64).into()])?
        .first::<u32>(Some("attempts")).await?;

    Ok(hit.unwrap_or(100) > 8)
}

pub(in crate::features::editor) fn verify(encoded: &str, password: &[u8]) -> bool {
    let Ok(hash) = PasswordHash::new(encoded) else {
        return false;
    };

    hash.algorithm.as_str() == "argon2id"
        && Argon2::default().verify_password(password, &hash).is_ok()
}

pub(super) fn denied() -> Result<Response> {
    problem(
        401,
        "UNAUTHORIZED",
        "Não foi possível entrar na conta editorial.",
    )
}

const DUMMY: &str = "$argon2id$v=19$m=19456,t=2,p=1$YXRsYXMtcGxhY2Vob2xkZXI$SmX9j7DlpNnz7kj2dc6MuH7cfRZYXfIqPAgd6wjwAz8";
