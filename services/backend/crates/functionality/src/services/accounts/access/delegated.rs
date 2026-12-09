use axum::extract::Request;
use serde_json::json;
use worker::Env;

use crate::services::accounts::access::{Identity, origin};
use crate::services::accounts::{policy, session};
use atlas_infrastructure::{
    queries::Db,
    services::crypto::{equal, hash},
};
use atlas_interface::{
    models::{Failure, Result},
    services::header,
};

pub(crate) const AUDIT: &str = "INSERT INTO admin_audit_log
    (id,admin_id,action,resource_type,resource_id,metadata,created_at)
    VALUES (lower(hex(randomblob(16))),?1,CASE WHEN EXISTS (
      SELECT 1 FROM student_sessions s JOIN student_users u ON s.student_id=u.id
      JOIN student_settings p ON p.id=1 WHERE s.token_hash=?5 AND 'student:'||u.id=?1
      AND s.level='full' AND s.expires_at>unixepoch() AND u.disabled=0
      AND coalesce(?7,p.access_required)=1
      AND (coalesce(?8,p.email_verification_required)=0 OR u.email_verified=1)
      AND (u.role='admin' OR (?6=0 AND u.role='editor'))
    ) THEN ?2 ELSE NULL END,?3,?4,'{}',strftime('%Y-%m-%dT%H:%M:%fZ','now'))";

pub(crate) fn csrf(token_hash: &str) -> String {
    hash(format!("atlas:student:editor:{token_hash}").as_bytes())
}

pub(crate) async fn authorize(
    db: &Db,
    req: &Request,
    env: &Env,
    management: bool,
) -> Result<Identity> {
    let access_override = policy::access_required_override(env);
    if !policy::access_required(db, access_override).await? {
        return crate::services::accounts::access::legacy(
            db,
            req,
            env,
            access_override,
        )
        .await;
    }

    let student = session::identify(db, req, "full", env).await?;
    if !permits(&student.role, management) {
        return Err(Failure(
            403,
            "FORBIDDEN",
            "Seu cargo não permite esta operação.",
        ));
    }

    let csrf = csrf(&student.token_hash);
    if req.method() != "GET" && req.method() != "HEAD" {
        origin::require(req, env)?;
        if !equal(&csrf, header(req.headers(), "x-csrf-token")) {
            return Err(Failure(
                403,
                "CSRF_INVALID",
                "O token de segurança é inválido.",
            ));
        }
    }

    Ok(Identity {
        id: json!(format!("student:{}", student.id)),
        username: json!(student.email),
        expires: json!(student.expires_at),
        session: student.token_hash,
        role: student.role,
        student: true,
        access_override,
        email_override: student.email_override,
        management,
        csrf,
    })
}

pub(crate) async fn staff(db: &Db, req: &Request, env: &Env) -> Result<bool> {
    let student = session::lookup(db, req, env).await?;

    Ok(student.is_some_and(|user| user.level == "full" && permits(&user.role, false)))
}

fn permits(role: &str, management: bool) -> bool {
    role == "admin" || (!management && role == "editor")
}

#[cfg(all(test, not(target_arch = "wasm32")))]
mod tests {
    use super::permits;

    #[test]
    fn editors_and_administrators_count_as_staff() {
        assert!(permits("admin", false));
        assert!(permits("editor", false));
    }

    #[test]
    fn students_and_unknown_roles_never_count_as_staff() {
        for role in ["student", "", "Admin", "owner"] {
            assert!(!permits(role, false), "{role}");
            assert!(!permits(role, true), "{role}");
        }
    }

    #[test]
    fn account_management_stays_with_administrators() {
        assert!(permits("admin", true));
        assert!(!permits("editor", true));
    }
}
