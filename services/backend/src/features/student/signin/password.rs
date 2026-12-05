use axum::{
    body::Body,
    extract::{Request, State},
    response::Response,
};
use serde_json::json;
use worker::Env;

use crate::{
    features::{
        account::{access::origin, signin::password},
        student::{policy, session},
    },
    platform::store::Db,
    transport::{
        request::{field, json_body},
        response::{Failure, Result, reply},
    },
};

#[worker::send]
pub(in crate::features::student) async fn change(
    State(env): State<Env>,
    req: Request,
) -> Result<Response> {
    origin::require(&req, &env)?;
    let db = Db::open(&env)?;

    rotate(&db, req, false).await
}

pub(crate) async fn rotate(db: &Db, req: Request, editorial: bool) -> Result<Response> {
    let user = session::identify(db, &req, "full").await?;
    let (parts, body) = req.into_parts();
    let data = json_body(Request::new(body), 4096).await?;
    let current = field(&data, "currentPassword", 512)?;
    let replacement = field(&data, "newPassword", 512)?;
    policy::limit(db, &parts.headers, "password", &user.email).await?;

    let row = db
        .one(
            "SELECT password_hash FROM student_users WHERE id=?",
            &[json!(user.id)],
        )
        .await?
        .ok_or_else(Failure::denied)?;
    let old = row["password_hash"].as_str().ok_or_else(Failure::denied)?;

    if !password::verify(current, old) {
        return Err(Failure::denied());
    }

    let encoded = password::encode(replacement)?;
    apply(db, &user, old, encoded, editorial).await?;

    let mut response = reply(200, json!({"ok":true}));
    session::attach(
        &mut response,
        &Request::from_parts(parts, Body::empty()),
        "",
        Some(0),
    )?;

    Ok(response)
}

async fn apply(
    db: &Db,
    user: &session::Identity,
    old: &str,
    encoded: String,
    editorial: bool,
) -> Result<()> {
    let guard = db.guard(
        "SELECT 1 FROM student_sessions s
         JOIN student_users u ON u.id=s.student_id JOIN student_settings p ON p.id=1
         WHERE s.token_hash=? AND u.id=? AND u.password_hash=? AND u.disabled=0
         AND s.level='full' AND s.expires_at>unixepoch()
         AND (u.email_verified=1 OR p.email_verification_required=0)
         AND (?=0 OR (p.access_required=1 AND u.role IN ('editor','admin')))",
        &[
            json!(user.token_hash),
            json!(user.id),
            json!(old),
            json!(editorial),
        ],
    )?;
    let owner = json!(user.id);
    let change = db.sql(
        "UPDATE student_users SET password_hash=? WHERE id=?",
        &[json!(encoded), owner.clone()],
    )?;
    let revoke = db.sql("DELETE FROM student_sessions WHERE student_id=?", &[owner])?;

    db.commit(vec![guard, change, revoke]).await
}
