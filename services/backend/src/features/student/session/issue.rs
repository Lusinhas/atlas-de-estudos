use axum::{extract::Request, response::Response};
use serde_json::{Value, json};

use crate::{
    features::student::signin,
    platform::{
        crypto::{hash, random},
        store::Db,
    },
    transport::response::{Result, reply},
};

const FULL: u32 = 28_800;
const PENDING: u32 = 300;

pub(in crate::features::student) async fn issue(
    db: &Db,
    req: &Request,
    user: &Value,
    methods: &[&str],
    policy: Value,
    remember: bool,
) -> Result<Response> {
    let pending = !methods.is_empty();
    let level = if pending { "pending" } else { "full" };
    let seconds = if pending { PENDING } else { FULL };
    let secret = random(32);

    let guard = db.guard(
        "SELECT 1 FROM student_users u JOIN student_settings p ON p.id=1
        WHERE u.id=? AND u.password_hash=? AND u.disabled=0
        AND (u.email_verified=1 OR p.email_verification_required=0)
        AND (EXISTS(SELECT 1 FROM student_totp WHERE student_id=u.id)
          OR EXISTS(SELECT 1 FROM student_passkeys WHERE student_id=u.id))=?",
        &[
            user["id"].clone(),
            user["password_hash"].clone(),
            json!(pending),
        ],
    )?;
    let mut writes = vec![guard];
    if let Some(old) = super::token(req) {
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

    let mut response = reply(200, signin::view(policy, Some(user), level, methods));
    super::attach(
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
    user: &super::Identity,
) -> Result<Response> {
    let secret = random(32);
    let args = [json!(user.token_hash), json!(user.id)];
    let guard = db.guard(
        "SELECT 1 FROM student_sessions s JOIN student_users u ON u.id=s.student_id
        JOIN student_settings p ON p.id=1 WHERE token_hash=? AND u.id=?
        AND s.level='pending' AND s.expires_at>unixepoch() AND u.disabled=0
        AND (u.email_verified=1 OR p.email_verification_required=0)",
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
    super::attach(&mut response, req, &secret, user.remember.then_some(FULL))?;
    Ok(response)
}
