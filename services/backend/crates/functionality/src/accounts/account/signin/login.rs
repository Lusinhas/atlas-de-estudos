use axum::extract::{Request, State};
use axum::response::Response;
use serde_json::{Value, json};
use worker::Env;

use super::session;
use crate::accounts::account::limits::Limiter;
use crate::accounts::account::{access, authorize, password as credentials};
use crate::accounts::student::policy;
use atlas_infrastructure::data::store::Db;
use atlas_interface::request::{field, header, json_body};
use atlas_interface::response::{Failure, Result};

#[worker::send]
pub async fn login(State(env): State<Env>, req: Request) -> Result<Response> {
    access::origin::require(&req, &env)?;

    let db = Db::open(&env)?;
    let access_override = policy::access_required_override(&env);
    if policy::access_required(&db, access_override).await? {
        return Err(Failure(
            403,
            "STUDENT_SIGNIN_REQUIRED",
            "Entre pela página inicial.",
        ));
    }

    let (parts, body) = req.into_parts();
    let data = json_body(Request::new(body), 4096).await?;
    let username = field(&data, "username", 128)?;
    let password = field(&data, "password", credentials::MAX_BYTES)?;
    let ip = header(&parts.headers, "cf-connecting-ip");
    let limiter = Limiter::credentials(&db, ip, username).await?;

    let user = limiter
        .settle(account(&db, username, password).await)
        .await?;

    let request = Request::from_parts(parts, axum::body::Body::empty());
    session::issue(&db, &request, &user, None, access_override).await
}

async fn account(db: &Db, username: &str, password: &str) -> Result<Value> {
    let user = db
        .one(
            "SELECT id,username,password_hash FROM admin_users
        WHERE username=? COLLATE NOCASE AND disabled=0",
            &[json!(username)],
        )
        .await?;

    let Some(user) = user else {
        credentials::dummy(password);

        return Err(Failure::denied());
    };

    if !credentials::verify(password, user["password_hash"].as_str().unwrap_or("")) {
        return Err(Failure::denied());
    }

    Ok(user)
}

#[worker::send]
pub async fn password(State(env): State<Env>, req: Request) -> Result<Response> {
    let db = Db::open(&env)?;
    let identity = authorize(&db, &req, &env).await?;
    if identity.student {
        return crate::accounts::student::rotate(&db, req, Some(identity), &env).await;
    }

    let (parts, body) = req.into_parts();
    let data = json_body(Request::new(body), 4096).await?;
    let user = db
        .one(
            "SELECT id,username,password_hash FROM admin_users WHERE id=?",
            std::slice::from_ref(&identity.id),
        )
        .await?
        .ok_or_else(Failure::denied)?;
    let current = field(&data, "currentPassword", credentials::MAX_BYTES)?;

    if !credentials::verify(current, user["password_hash"].as_str().unwrap_or("")) {
        return Err(Failure::denied());
    }

    let username = user["username"].as_str().ok_or_else(Failure::denied)?;
    let replacement =
        credentials::Replacement::read(&data, "newPassword", username)?.encode()?;
    let request = Request::from_parts(parts, axum::body::Body::empty());
    session::issue(
        &db,
        &request,
        &user,
        Some((identity, replacement)),
        policy::access_required_override(&env),
    )
    .await
}
