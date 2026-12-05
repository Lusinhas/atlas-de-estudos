use axum::extract::{Request, State};
use axum::response::Response;
use serde_json::json;
use worker::Env;

use super::{password as credentials, session};
use crate::features::account::{access, authorize};
use crate::platform::crypto::hash;
use crate::platform::http::request::{field, header, json_body};
use crate::platform::http::response::{Failure, Result};
use crate::platform::store::Db;

#[worker::send]
pub async fn login(State(env): State<Env>, req: Request) -> Result<Response> {
    access::origin::require(&req, &env)?;

    let db = Db::open(&env)?;
    let ip = hash(header(req.headers(), "cf-connecting-ip").as_bytes());
    let (parts, body) = req.into_parts();
    let data = json_body(Request::new(body), 4096).await?;
    let username = field(&data, "username", 128)?;
    let password = field(&data, "password", 512)?;
    rate(&db, &ip).await?;
    rate(
        &db,
        &format!("user:{}", hash(username.to_lowercase().as_bytes())),
    )
    .await?;

    let user = db
        .one(
            "SELECT id,username,password_hash FROM admin_users
        WHERE username=? COLLATE NOCASE AND disabled=0",
            &[json!(username)],
        )
        .await?
        .ok_or_else(Failure::denied)?;
    let old = user["password_hash"].as_str().unwrap_or_default();

    if !credentials::verify(password, old) {
        return Err(Failure::denied());
    }

    let request = Request::from_parts(parts, axum::body::Body::empty());
    session::issue(&db, &request, &user, None).await
}

#[worker::send]
pub async fn password(State(env): State<Env>, req: Request) -> Result<Response> {
    let db = Db::open(&env)?;
    let identity = authorize(&db, &req, &env).await?;
    let (parts, body) = req.into_parts();
    let data = json_body(Request::new(body), 4096).await?;
    let user = db
        .one(
            "SELECT id,username,password_hash FROM admin_users WHERE id=?",
            &[identity.id],
        )
        .await?
        .ok_or_else(Failure::denied)?;
    let current = field(&data, "currentPassword", 512)?;

    if !credentials::verify(current, user["password_hash"].as_str().unwrap_or("")) {
        return Err(Failure::denied());
    }

    let replacement = credentials::encode(field(&data, "newPassword", 512)?)?;
    let request = Request::from_parts(parts, axum::body::Body::empty());
    session::issue(&db, &request, &user, Some(replacement)).await
}

async fn rate(db: &Db, actor: &str) -> Result<()> {
    let sql="INSERT INTO admin_login_limits (actor,window_start,attempts)
        VALUES (?,unixepoch()/600,1) ON CONFLICT(actor) DO UPDATE SET
        attempts=CASE WHEN window_start=excluded.window_start THEN attempts+1 ELSE 1 END,
        window_start=excluded.window_start RETURNING attempts";

    if db
        .one(sql, &[json!(actor)])
        .await?
        .is_some_and(|r| r["attempts"].as_u64() > Some(12))
    {
        return Err(Failure(
            429,
            "RATE_LIMIT",
            "Aguarde antes de tentar novamente.",
        ));
    }

    Ok(())
}
