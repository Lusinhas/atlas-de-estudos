use axum::{
    body::Body,
    extract::{Request, State},
    response::Response,
};
use serde_json::json;
use worker::Env;

use crate::queries::accounts::student::password::{
    confirm, replacement, session as session_row,
};
use crate::services::accounts::{
    access::{Identity as Editor, origin},
    password, policy, session,
};
use crate::services::notebook::live;
use atlas_infrastructure::{
    queries::Db,
    services::crypto::{hash, random},
};
use atlas_interface::{
    models::{Failure, Result, reply},
    services::{field, json_body},
};

#[worker::send]
pub(crate) async fn change(State(env): State<Env>, req: Request) -> Result<Response> {
    origin::require(&req, &env)?;
    let db = Db::open(&env)?;

    rotate(&db, req, None, &env).await
}

pub(crate) async fn rotate(
    db: &Db,
    req: Request,
    editor: Option<Editor>,
    env: &Env,
) -> Result<Response> {
    let user = session::identify(db, &req, "full", env).await?;
    let (parts, body) = req.into_parts();
    let data = json_body(Request::new(body), 4096).await?;
    let current = field(&data, "currentPassword", password::MAX_BYTES)?;
    let limiter = policy::limit(db, &parts.headers, "password", &user.email).await?;

    let row = limiter.settle(confirm(db, &user, current).await).await?;
    let old = row["password_hash"].as_str().ok_or_else(Failure::denied)?;

    let encoded =
        password::Replacement::read(&data, "newPassword", &user.email)?.encode()?;
    let mut writes = replacement(db, &user, old, encoded, editor.as_ref())?;
    let (body, secret, age) = if let Some(mut editor) = editor {
        let secret = random(32);
        let token_hash = hash(secret.as_bytes());
        writes.push(session_row(db, &token_hash, &user, &row)?);
        editor.replace_student_session(token_hash);
        let age = serde_json::from_value(row["cookie_age"].clone())
            .map_err(|_| Failure::denied())?;
        (editor.public(), secret, age)
    } else {
        (json!({"ok":true}), String::new(), Some(0))
    };
    db.commit(writes).await?;
    live::revoke(env, &user.id, None).await;

    let mut response = reply(200, body);
    session::attach(
        &mut response,
        &Request::from_parts(parts, Body::empty()),
        &secret,
        age,
    )?;

    Ok(response)
}
