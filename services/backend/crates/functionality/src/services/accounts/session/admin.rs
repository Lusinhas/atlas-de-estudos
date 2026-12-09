use atlas_infrastructure::queries::Db;
use atlas_infrastructure::services::crypto::{hash, random};
use atlas_interface::models::{Failure, Result, reply};
use atlas_interface::services::{Cookie, attach};
use axum::extract::Request;

use axum::response::Response;
use serde_json::{Value, json};

pub async fn issue(
    db: &Db,
    req: &Request,
    user: &Value,
    rotation: Option<(crate::services::accounts::access::Identity, String)>,
    access_override: Option<bool>,
) -> Result<Response> {
    let session = random(32);
    let csrf = random(32);
    let id = &user["id"];
    let mut writes = vec![db.guard(
        "SELECT id FROM admin_users
        WHERE id=? AND password_hash=? AND disabled=0
          AND EXISTS(SELECT 1 FROM student_settings WHERE id=1 AND coalesce(?3,access_required)=0)",
        &[
            id.clone(),
            user["password_hash"].clone(),
            json!(access_override),
        ],
    )?];

    let login = rotation.is_none();
    if let Some((identity, password_hash)) = rotation {
        let account = id.as_str().ok_or_else(Failure::denied)?;
        writes.push(identity.audit(db, "change_password", "admin_users", account)?);
        writes.push(db.sql(
            "UPDATE admin_users SET password_hash=? WHERE id=?",
            &[json!(password_hash), id.clone()],
        )?);
        writes.push(db.sql(
            "UPDATE admin_sessions SET revoked_at=strftime('%Y-%m-%dT%H:%M:%fZ','now')
            WHERE admin_id=? AND revoked_at IS NULL",
            std::slice::from_ref(id),
        )?);
    }

    let expiry = db
        .one(
            "SELECT strftime('%Y-%m-%dT%H:%M:%fZ','now','+8 hours') AS expires",
            &[],
        )
        .await?
        .unwrap()["expires"]
        .clone();

    writes.push(db.sql(
        "INSERT INTO admin_sessions
        (id,admin_id,token_hash,csrf_hash,created_at,last_used_at,expires_at)
        VALUES (?,?,?,?,strftime('%Y-%m-%dT%H:%M:%fZ','now'),strftime('%Y-%m-%dT%H:%M:%fZ','now'),?)",
        &[
            json!(random(16)),
            id.clone(),
            json!(hash(session.as_bytes())),
            json!(hash(csrf.as_bytes())),
            expiry.clone(),
        ],
    )?);
    writes.push(db.sql(
        "UPDATE admin_users SET last_login_at=strftime('%Y-%m-%dT%H:%M:%fZ','now')
        WHERE id=?",
        std::slice::from_ref(id),
    )?);
    if login {
        writes.push(db.sql(
            "INSERT INTO admin_audit_log
                (id,admin_id,action,resource_type,metadata,created_at)
             VALUES (lower(hex(randomblob(16))),?1,'login','session','{}',
                     strftime('%Y-%m-%dT%H:%M:%fZ','now'))",
            std::slice::from_ref(id),
        )?);
    }

    db.commit(writes).await?;

    let mut res = reply(
        200,
        json!({
            "admin": { "id": id, "username": user["username"] },
            "csrfToken": csrf,
            "expiresAt": expiry
        }),
    );
    cookies(&mut res, req, &session, &csrf, 28800)?;

    Ok(res)
}

pub fn cookies(
    res: &mut Response,
    req: &Request,
    session: &str,
    csrf: &str,
    age: u32,
) -> Result<()> {
    for (name, value, script) in [
        ("atlas_admin_session", session, false),
        ("atlas_admin_csrf", csrf, true),
    ] {
        let cookie = Cookie {
            name,
            value,
            age: Some(age),
            site: "Strict",
            script,
        };

        attach(res, req.headers(), cookie)?;
    }

    Ok(())
}
