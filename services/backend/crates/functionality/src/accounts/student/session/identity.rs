use axum::extract::Request;
use serde_json::json;
use worker::Env;

use crate::accounts::{
    account::password, student::policy::email_verification_override,
};
use atlas_infrastructure::data::store::Db;
use atlas_interface::response::{Failure, Result};

pub(in crate::accounts::student) const ACTIVE: &str = "FROM student_sessions s
     JOIN student_users u ON u.id=s.student_id JOIN student_settings p ON p.id=1
     WHERE s.token_hash=?1 AND s.expires_at>unixepoch() AND u.disabled=0
       AND (coalesce(?2,p.email_verification_required)=0 OR u.email_verified=1)";

pub(crate) struct Identity {
    pub id: String,
    pub token_hash: String,
    pub email: String,
    pub(in crate::accounts::student) username: Option<String>,
    pub level: String,
    pub role: String,
    pub(crate) email_override: Option<bool>,
    pub(super) remember: bool,
    pub expires_at: String,
}

pub(crate) async fn lookup(
    db: &Db,
    req: &Request,
    env: &Env,
) -> Result<Option<Identity>> {
    let Some(token_hash) = super::token(req) else {
        return Ok(None);
    };
    let email_override = email_verification_override(env);
    let row = db
        .one(
            &format!(
                "SELECT u.id,u.email,u.username,u.role,s.level,s.remember_me,
                 strftime('%Y-%m-%dT%H:%M:%fZ',s.expires_at,'unixepoch') AS expires
                 {ACTIVE}"
            ),
            &[json!(token_hash), json!(email_override)],
        )
        .await?;

    Ok(row.map(|data| Identity {
        id: data["id"].as_str().unwrap_or_default().to_owned(),
        email: data["email"].as_str().unwrap_or_default().to_owned(),
        username: data["username"].as_str().map(str::to_owned),
        level: data["level"].as_str().unwrap_or_default().to_owned(),
        remember: data["remember_me"] == 1,
        role: data["role"].as_str().unwrap_or("student").to_owned(),
        email_override,
        expires_at: data["expires"].as_str().unwrap_or_default().to_owned(),
        token_hash,
    }))
}

pub(crate) async fn identify(
    db: &Db,
    req: &Request,
    level: &str,
    env: &Env,
) -> Result<Identity> {
    lookup(db, req, env)
        .await?
        .filter(|user| user.level == level)
        .ok_or_else(Failure::denied)
}

pub(crate) async fn check_password(
    db: &Db,
    user: &Identity,
    guess: &str,
) -> Result<()> {
    let row = db
        .one(
            "SELECT password_hash FROM student_users WHERE id=? AND disabled=0",
            &[json!(user.id)],
        )
        .await?
        .ok_or_else(Failure::denied)?;

    if !password::verify(guess, row["password_hash"].as_str().unwrap_or_default()) {
        return Err(Failure::denied());
    }

    Ok(())
}
