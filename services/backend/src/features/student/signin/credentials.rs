use axum::{
    body::Body,
    extract::{Request, State},
    response::Response,
};
use serde_json::json;
use worker::Env;

use crate::{
    features::{
        account::{access::origin, password},
        factors, notebook,
        student::{policy, session},
    },
    platform::store::Db,
    transport::{
        request::{field, json_body},
        response::{Failure, Result, reply},
    },
};

#[worker::send]
pub(in crate::features::student) async fn login(
    State(env): State<Env>,
    req: Request,
) -> Result<Response> {
    origin::require(&req, &env)?;
    let db = Db::open(&env)?;
    let (parts, body) = req.into_parts();
    let data = json_body(Request::new(body), 4096).await?;
    let address = policy::email(&data)?;
    let guess = field(&data, "password", 512)?;
    let remember = match data.get("rememberMe") {
        Some(value) => value.as_bool().ok_or_else(Failure::input)?,
        None => false,
    };

    policy::limit(&db, &parts.headers, "login", &address).await?;

    let user = db
        .one(
            "SELECT id,email,username,role,password_hash,email_verified,disabled
             FROM student_users WHERE email=?",
            &[json!(address)],
        )
        .await?;
    let Some(user) = user else {
        let _ = argon2::Argon2::default().hash_password_into(
            guess.as_bytes(),
            b"student password verification",
            &mut [0; 32],
        );
        return Err(Failure::denied());
    };

    if !password::verify(guess, user["password_hash"].as_str().unwrap_or_default())
        || user["disabled"] != 0
    {
        return Err(Failure::denied());
    }

    let policy = super::status::settings(&db, &env).await?;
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
            notebook::live::close(&env, student, &token).await;
        }
    }

    let mut response = reply(200, json!({"ok":true}));
    session::attach(&mut response, &req, "", Some(0))?;
    Ok(response)
}
