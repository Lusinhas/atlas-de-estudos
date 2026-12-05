use worker::{D1Database, D1PreparedStatement, Response, Result};

use crate::features::editor::auth::Session;
use crate::platform::http::problem;

pub fn audit(
    db: &D1Database,
    session: &Session,
    action: &str,
    resource: &str,
    id: &str,
    now: &str,
) -> Result<D1PreparedStatement> {
    audit_id(
        db,
        session,
        action,
        resource,
        id,
        now,
        &uuid::Uuid::new_v4().to_string(),
    )
}

pub fn audit_id(
    db: &D1Database,
    session: &Session,
    action: &str,
    resource: &str,
    id: &str,
    now: &str,
    receipt: &str,
) -> Result<D1PreparedStatement> {
    db.prepare(
        "INSERT INTO admin_audit_log(id,admin_id,action,resource_type,resource_id,metadata,created_at)
         SELECT ?,?,?,?,?,'{}',? WHERE changes()>0",
    ).bind(&[receipt.into(), session.admin_id.clone().into(),
        action.into(), resource.into(), id.into(), now.into()])
}

pub(super) fn text(value: &str, limit: usize) -> bool {
    !value.is_empty()
        && value.chars().count() <= limit
        && !value.chars().any(|character| {
            character.is_control() && !matches!(character, '\n' | '\t')
        })
}

pub(super) fn invalid() -> Result<Response> {
    problem(400, "INVALID_INPUT", "Dados editoriais inválidos.")
}
