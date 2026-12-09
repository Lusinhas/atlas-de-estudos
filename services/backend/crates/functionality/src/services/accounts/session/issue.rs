use axum::{extract::Request, response::Response};
use serde_json::{Value, json};

use crate::models::accounts::session::view;
use atlas_infrastructure::{
    queries::Db,
    services::crypto::{hash, random},
};
use atlas_interface::models::{Result, reply};

const FULL: u32 = 28_800;
const PENDING: u32 = 300;

pub(crate) async fn issue(
    db: &Db,
    req: &Request,
    user: &Value,
    methods: &[&str],
    policy: Value,
    remember: bool,
    email_override: Option<bool>,
) -> Result<Response> {
    let pending = !methods.is_empty();
    let level = if pending { "pending" } else { "full" };
    let seconds = if pending { PENDING } else { FULL };
    let secret = random(32);

    let guard = db.guard(
        "SELECT 1 FROM student_users u JOIN student_settings p ON p.id=1
        WHERE u.id=?1 AND u.password_hash=?2 AND u.disabled=0
        AND (u.email_verified=1 OR coalesce(?4,p.email_verification_required)=0)
        AND (EXISTS(SELECT 1 FROM student_totp WHERE student_id=u.id)
          OR EXISTS(SELECT 1 FROM student_passkeys WHERE student_id=u.id))=?3",
        &[
            user["id"].clone(),
            user["password_hash"].clone(),
            json!(pending),
            json!(email_override),
        ],
    )?;
    let mut writes = vec![guard];
    if let Some(old) = crate::services::accounts::session::token(req) {
        writes.push(db.sql(
            "DELETE FROM student_sessions WHERE token_hash=?",
            &[json!(old)],
        )?);
    }
    writes.push(db.sql(
        "INSERT INTO student_sessions(token_hash,student_id,level,expires_at,remember_me)
        VALUES(?,?,?,unixepoch()+?,?)",
        &[
            json!(hash(secret.as_bytes())),
            user["id"].clone(),
            json!(level),
            json!(seconds),
            json!(remember),
        ],
    )?);
    db.commit(writes).await?;

    let mut response = reply(200, view(policy, Some(user), level, methods));
    crate::services::accounts::session::attach(
        &mut response,
        req,
        &secret,
        (!pending && remember).then_some(FULL),
    )?;
    Ok(response)
}

pub(crate) async fn promote(
    db: &Db,
    req: &Request,
    user: &crate::services::accounts::session::Identity,
) -> Result<Response> {
    let secret = random(32);
    let args = [
        json!(user.token_hash),
        json!(user.id),
        json!(user.email_override),
    ];
    let guard = db.guard(
        "SELECT 1 FROM student_sessions s JOIN student_users u ON u.id=s.student_id
        JOIN student_settings p ON p.id=1 WHERE token_hash=? AND u.id=?
        AND s.level='pending' AND s.expires_at>unixepoch() AND u.disabled=0
        AND (u.email_verified=1 OR coalesce(?3,p.email_verification_required)=0)",
        &args,
    )?;
    let rotate = db.sql(
        "UPDATE student_sessions SET token_hash=?,level='full',
        expires_at=unixepoch()+?,mfa_verified_at=unixepoch() WHERE token_hash=?",
        &[json!(hash(secret.as_bytes())), json!(FULL), args[0].clone()],
    )?;
    let cleanup = db.sql(
        "DELETE FROM student_mfa_challenges WHERE token_hash=?",
        &args[..1],
    )?;
    db.commit(vec![guard, cleanup, rotate]).await?;

    let mut response = reply(200, json!({"authenticated":true,"pendingMfa":false}));
    crate::services::accounts::session::attach(
        &mut response,
        req,
        &secret,
        user.remember.then_some(FULL),
    )?;
    Ok(response)
}
