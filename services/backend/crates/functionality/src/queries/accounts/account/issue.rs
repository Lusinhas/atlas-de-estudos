use serde_json::{Value, json};
use worker::D1PreparedStatement;

use atlas_infrastructure::{queries::Db, services::crypto::random};
use atlas_interface::models::Result;

pub(crate) struct Opening<'a> {
    pub(crate) id: &'a Value,
    pub(crate) session: String,
    pub(crate) csrf: String,
    pub(crate) expiry: &'a Value,
}

pub(crate) fn eligible(
    db: &Db,
    user: &Value,
    access_override: Option<bool>,
) -> Result<D1PreparedStatement> {
    db.guard(
        "SELECT id FROM admin_users
        WHERE id=? AND password_hash=? AND disabled=0
          AND EXISTS(SELECT 1 FROM student_settings WHERE id=1 AND coalesce(?3,access_required)=0)",
        &[
            user["id"].clone(),
            user["password_hash"].clone(),
            json!(access_override),
        ],
    )
}

pub(crate) fn rotate(
    db: &Db,
    id: &Value,
    password_hash: &str,
) -> Result<[D1PreparedStatement; 2]> {
    let change = db.sql(
        "UPDATE admin_users SET password_hash=? WHERE id=?",
        &[json!(password_hash), id.clone()],
    )?;
    let revoke = db.sql(
        "UPDATE admin_sessions SET revoked_at=strftime('%Y-%m-%dT%H:%M:%fZ','now')
            WHERE admin_id=? AND revoked_at IS NULL",
        std::slice::from_ref(id),
    )?;

    Ok([change, revoke])
}

pub(crate) async fn expiry(db: &Db) -> Result<Value> {
    let row = db
        .one(
            "SELECT strftime('%Y-%m-%dT%H:%M:%fZ','now','+8 hours') AS expires",
            &[],
        )
        .await?;

    Ok(row.unwrap()["expires"].clone())
}

pub(crate) fn open(db: &Db, opening: Opening) -> Result<[D1PreparedStatement; 2]> {
    let session = db.sql(
        "INSERT INTO admin_sessions
        (id,admin_id,token_hash,csrf_hash,created_at,last_used_at,expires_at)
        VALUES (?,?,?,?,strftime('%Y-%m-%dT%H:%M:%fZ','now'),strftime('%Y-%m-%dT%H:%M:%fZ','now'),?)",
        &[
            json!(random(16)),
            opening.id.clone(),
            json!(opening.session),
            json!(opening.csrf),
            opening.expiry.clone(),
        ],
    )?;
    let seen = db.sql(
        "UPDATE admin_users SET last_login_at=strftime('%Y-%m-%dT%H:%M:%fZ','now')
        WHERE id=?",
        std::slice::from_ref(opening.id),
    )?;

    Ok([session, seen])
}

pub(crate) fn login(db: &Db, id: &Value) -> Result<D1PreparedStatement> {
    db.sql(
        "INSERT INTO admin_audit_log
                (id,admin_id,action,resource_type,metadata,created_at)
             VALUES (lower(hex(randomblob(16))),?1,'login','session','{}',
                     strftime('%Y-%m-%dT%H:%M:%fZ','now'))",
        std::slice::from_ref(id),
    )
}
