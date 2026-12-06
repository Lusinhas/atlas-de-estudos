mod attempts;
mod challenge;
mod management;

use serde_json::{Value, json};

use crate::features::student::session::Identity;
use crate::platform::store::Db;
use crate::transport::response::{Failure, Result};

pub(super) use attempts::attempt;
pub(super) use challenge::{consume, save};
pub(super) use management::{activate, remove};

#[cfg(all(test, not(target_arch = "wasm32")))]
mod tests;

const METHOD_QUERY: &str =
    "SELECT EXISTS(SELECT 1 FROM student_totp WHERE student_id=?1) AS totp,
            EXISTS(SELECT 1 FROM student_passkeys WHERE student_id=?1) AS passkey";

pub(crate) async fn methods(db: &Db, id: &str) -> Result<Vec<&'static str>> {
    let row = db
        .one(METHOD_QUERY, &[json!(id)])
        .await?
        .unwrap_or_default();

    Ok(["totp", "passkey"]
        .into_iter()
        .filter(|name| row[*name] == 1)
        .collect())
}

pub(in crate::features::factors) async fn descriptors(
    db: &Db,
    id: &str,
) -> Result<Vec<Value>> {
    db.rows(
        "SELECT id,label,created_at AS createdAt FROM student_passkeys
         WHERE student_id=? ORDER BY created_at,id",
        &[json!(id)],
    )
    .await
}

pub(in crate::features::factors) async fn recent(
    db: &Db,
    student: &Identity,
) -> Result<()> {
    let row = db
        .one(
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
        )
        .await?;

    row.map(|_| ()).ok_or(Failure(
        403,
        "MFA_REAUTH_REQUIRED",
        "Entre novamente e confirme um fator para continuar.",
    ))
}
