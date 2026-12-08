use serde_json::json;
use worker::D1PreparedStatement;

use crate::accounts::student::session::Identity;
use atlas_infrastructure::data::store::Db;
use atlas_interface::response::{Failure, Result};

pub(in crate::accounts::factors) async fn activate(
    db: &Db,
    student: &Identity,
    writes: Vec<D1PreparedStatement>,
) -> Result<()> {
    let owner = [
        json!(student.token_hash),
        json!(student.id),
        json!(student.email_override),
    ];
    let guard = db.guard(
        "SELECT 1 FROM student_sessions WHERE token_hash=?1 AND student_id=?2
         AND level='full' AND expires_at>unixepoch()
         AND EXISTS (SELECT 1 FROM student_users u JOIN student_settings p ON p.id=1
           WHERE u.id=student_id AND u.disabled=0
           AND (u.email_verified=1 OR coalesce(?3,p.email_verification_required)=0)) AND
         (mfa_verified_at>=unixepoch()-300 OR
         (NOT EXISTS(SELECT 1 FROM student_totp WHERE student_id=?2)
          AND NOT EXISTS(SELECT 1 FROM student_passkeys WHERE student_id=?2)))",
        &owner,
    )?;

    let confirm = db.sql(
        "UPDATE student_sessions SET mfa_verified_at=unixepoch() WHERE token_hash=?",
        &[json!(student.token_hash)],
    )?;

    let mut batch = vec![guard];
    batch.extend(writes);
    batch.extend([confirm, revoke_others(db, student)?]);

    db.commit(batch).await
}

pub(in crate::accounts::factors) async fn remove(
    db: &Db,
    student: &Identity,
    method: &str,
    id: Option<&str>,
) -> Result<()> {
    let query = match (method, id) {
        ("totp", None) => "DELETE FROM student_totp WHERE student_id=?1",
        ("passkey", Some(_)) => {
            "DELETE FROM student_passkeys WHERE student_id=?1 AND id=?2"
        }
        _ => return Err(Failure::input()),
    };
    let args = id.map_or_else(
        || vec![json!(student.id)],
        |id| vec![json!(student.id), json!(id)],
    );
    let guard = db.guard(
        "SELECT 1 FROM student_sessions WHERE token_hash=? AND student_id=?
         AND level='full' AND expires_at>unixepoch()
         AND EXISTS (SELECT 1 FROM student_users u JOIN student_settings p ON p.id=1
           WHERE u.id=student_id AND u.disabled=0
           AND (u.email_verified=1 OR coalesce(?3,p.email_verification_required)=0))
         AND mfa_verified_at>=unixepoch()-300",
        &[
            json!(student.token_hash),
            json!(student.id),
            json!(student.email_override),
        ],
    )?;

    db.commit(vec![
        guard,
        db.sql(query, &args)?,
        db.guard("SELECT 1 WHERE changes()=1", &[])?,
        revoke_others(db, student)?,
    ])
    .await
}

fn revoke_others(db: &Db, student: &Identity) -> Result<D1PreparedStatement> {
    db.sql(
        "DELETE FROM student_sessions WHERE student_id=? AND token_hash<>?",
        &[json!(student.id), json!(student.token_hash)],
    )
}
