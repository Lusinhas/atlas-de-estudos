use worker::{D1Database, Env, Request, Response, Result};

use crate::features::editor::{
    auth::{Grant, Session},
    change::audit_id,
};
use crate::platform::{http::problem, input};

pub(super) async fn rotate(
    req: &Request,
    env: &Env,
    db: &D1Database,
    session: &Session,
    now: u64,
    previous: &str,
    replacement: &str,
) -> Result<Response> {
    let instant = input::instant(now);
    let receipt = uuid::Uuid::new_v4().to_string();
    let grant = Grant::new(now)?;
    let update = db
        .prepare(
            "UPDATE admin_users SET password_hash=?1
         WHERE id=?2 AND password_hash=?3 AND disabled=0
          AND EXISTS(SELECT 1 FROM admin_sessions
            WHERE id=?4 AND admin_id=?2 AND revoked_at IS NULL AND expires_at>?5)",
        )
        .bind(&[
            replacement.into(),
            session.admin_id.clone().into(),
            previous.into(),
            session.id.clone().into(),
            instant.clone().into(),
        ])?;
    let audit = audit_id(
        db,
        session,
        "change_password",
        "admin",
        &session.admin_id,
        &instant,
        &receipt,
    )?;
    let revoke = db.prepare(
         "UPDATE admin_sessions SET revoked_at=?1 WHERE admin_id=?2 AND revoked_at IS NULL
            AND EXISTS(SELECT 1 FROM admin_audit_log WHERE id=?3)",
    ).bind(&[instant.into(), session.admin_id.clone().into(), receipt.clone().into()])?;
    let create = grant.statement(db, &session.admin_id, replacement, &receipt)?;

    let batch = db.batch(vec![update, audit, revoke, create]).await?;
    if let Some(created) = batch.last()
        && input::changes(created)? == 1
    {
        return grant.response(req, env, &session.admin_id, &session.username);
    }

    problem(
        409,
        "CONFLICT",
        "A sessão mudou. Entre novamente na área editorial.",
    )
}
