use serde_json::{Value, json};
use worker::D1PreparedStatement;

use crate::services::accounts::session::Identity;
use atlas_infrastructure::queries::Db;
use atlas_interface::models::Result;

pub(crate) struct Opening<'a> {
    pub(crate) token_hash: String,
    pub(crate) user: &'a Value,
    pub(crate) level: &'a str,
    pub(crate) seconds: u32,
    pub(crate) remember: bool,
}

pub(crate) fn eligible(
    db: &Db,
    user: &Value,
    pending: bool,
    email_override: Option<bool>,
) -> Result<D1PreparedStatement> {
    db.guard(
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
    )
}

pub(crate) fn discard(db: &Db, token: &str) -> Result<D1PreparedStatement> {
    db.sql(
        "DELETE FROM student_sessions WHERE token_hash=?",
        &[json!(token)],
    )
}

pub(crate) fn open(db: &Db, opening: Opening) -> Result<D1PreparedStatement> {
    db.sql(
        "INSERT INTO student_sessions(token_hash,student_id,level,expires_at,remember_me)
        VALUES(?,?,?,unixepoch()+?,?)",
        &[
            json!(opening.token_hash),
            opening.user["id"].clone(),
            json!(opening.level),
            json!(opening.seconds),
            json!(opening.remember),
        ],
    )
}

pub(crate) fn promote(
    db: &Db,
    user: &Identity,
    token_hash: &str,
    seconds: u32,
) -> Result<[D1PreparedStatement; 3]> {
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
        &[json!(token_hash), json!(seconds), args[0].clone()],
    )?;
    let cleanup = db.sql(
        "DELETE FROM student_mfa_challenges WHERE token_hash=?",
        &args[..1],
    )?;

    Ok([guard, cleanup, rotate])
}
