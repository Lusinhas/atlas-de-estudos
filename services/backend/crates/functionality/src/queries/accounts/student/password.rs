use serde_json::json;
use worker::D1PreparedStatement;

use crate::services::accounts::{access::Identity as Editor, password, session};
use atlas_infrastructure::queries::Db;
use atlas_interface::models::{Failure, Result};

pub(crate) async fn confirm(
    db: &Db,
    user: &session::Identity,
    current: &str,
) -> Result<serde_json::Value> {
    let row = db
        .one(
            "SELECT u.password_hash,s.mfa_verified_at,s.remember_me,
                CASE WHEN s.remember_me=1 THEN s.expires_at-unixepoch() END AS cookie_age
             FROM student_users u JOIN student_sessions s ON s.student_id=u.id
             WHERE u.id=? AND s.token_hash=? AND s.expires_at>unixepoch()",
            &[json!(user.id), json!(user.token_hash)],
        )
        .await?
        .ok_or_else(Failure::denied)?;

    if !password::verify(current, row["password_hash"].as_str().unwrap_or_default()) {
        return Err(Failure::denied());
    }

    Ok(row)
}

pub(crate) fn replacement(
    db: &Db,
    user: &session::Identity,
    old: &str,
    encoded: String,
    editor: Option<&Editor>,
) -> Result<Vec<D1PreparedStatement>> {
    let guard = db.guard(
        "SELECT 1 FROM student_sessions s
         JOIN student_users u ON u.id=s.student_id JOIN student_settings p ON p.id=1
         WHERE s.token_hash=? AND u.id=? AND u.password_hash=? AND u.disabled=0
         AND s.level='full' AND s.expires_at>unixepoch()
         AND (u.email_verified=1 OR coalesce(?4,p.email_verification_required)=0)",
        &[
            json!(user.token_hash),
            json!(user.id),
            json!(old),
            json!(user.email_override),
        ],
    )?;
    let owner = json!(user.id);
    let change = db.sql(
        "UPDATE student_users SET password_hash=? WHERE id=?",
        &[json!(encoded), owner.clone()],
    )?;
    let revoke = db.sql("DELETE FROM student_sessions WHERE student_id=?", &[owner])?;

    let mut writes = vec![guard];
    if let Some(editor) = editor {
        writes.push(editor.audit(db, "change_password", "student_users", &user.id)?);
    }
    writes.extend([change, revoke]);
    Ok(writes)
}

pub(crate) fn session(
    db: &Db,
    token_hash: &str,
    user: &session::Identity,
    row: &serde_json::Value,
) -> Result<D1PreparedStatement> {
    db.sql(
        "INSERT INTO student_sessions
                (token_hash,student_id,level,expires_at,remember_me,mfa_verified_at)
             VALUES(?1,?2,'full',unixepoch(?3),?4,?5)",
        &[
            json!(token_hash),
            json!(user.id),
            json!(user.expires_at),
            row["remember_me"].clone(),
            row["mfa_verified_at"].clone(),
        ],
    )
}
