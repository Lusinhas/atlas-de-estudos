use axum::{
    body::Body,
    extract::{Request, State},
    response::Response,
};
use serde_json::json;
use worker::Env;

use crate::queries::accounts::student::credentials::account;
use crate::{
    queries::accounts::factors,
    services::accounts::{access::origin, password, policy, session},
};
use atlas_infrastructure::data::store::Db;
use atlas_interface::{
    request::{field, json_body},
    response::{Failure, Result, reply},
};

#[worker::send]
pub(crate) async fn login(State(env): State<Env>, req: Request) -> Result<Response> {
    origin::require(&req, &env)?;
    let db = Db::open(&env)?;
    let (parts, body) = req.into_parts();
    let data = json_body(Request::new(body), 4096).await?;
    let address = policy::email(&data)?;
    let guess = field(&data, "password", password::MAX_BYTES)?;
    let remember = match data.get("rememberMe") {
        Some(value) => value.as_bool().ok_or_else(Failure::input)?,
        None => false,
    };

    let limiter = policy::limit(&db, &parts.headers, "login", &address).await?;
    let user = limiter.settle(account(&db, &address, guess).await).await?;

    let policy =
        crate::handlers::accounts::student::status::settings(&db, &env).await?;
    if policy["emailVerificationRequired"] == true && user["email_verified"] != 1 {
        return Err(Failure(
            403,
            "EMAIL_UNVERIFIED",
            "Confirme o seu e-mail para entrar.",
        ));
    }

    let methods =
        factors::methods(&db, user["id"].as_str().ok_or_else(Failure::denied)?).await?;
    session::issue(
        &db,
        &Request::from_parts(parts, Body::empty()),
        &user,
        &methods,
        policy,
        remember,
        policy::email_verification_override(&env),
    )
    .await
}

#[worker::send]
pub(crate) async fn logout(State(env): State<Env>, req: Request) -> Result<Response> {
    origin::require(&req, &env)?;
    if let Some(token) = session::token(&req) {
        let ended = Db::open(&env)?
            .one(
                "DELETE FROM student_sessions WHERE token_hash=? RETURNING student_id",
                &[json!(token)],
            )
            .await?;

        if let Some(student) = ended.as_ref().and_then(|row| row["student_id"].as_str())
        {
            crate::services::notebook::live::close(&env, student, &token).await;
        }
    }

    let mut response = reply(200, json!({"ok":true}));
    session::attach(&mut response, &req, "", Some(0))?;
    Ok(response)
}
