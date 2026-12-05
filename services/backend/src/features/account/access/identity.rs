use crate::platform::store::Db;
use crate::transport::response::Result;
use serde_json::{Value, json};

const AUDIT: &str = "INSERT INTO admin_audit_log
    (id,admin_id,action,resource_type,resource_id,metadata,created_at)
    VALUES (lower(hex(randomblob(16))),?1,CASE WHEN EXISTS (
    SELECT 1 FROM admin_sessions s JOIN admin_users u ON s.admin_id=u.id
    WHERE s.id=?5 AND u.id=?1 AND u.disabled=0 AND s.revoked_at IS NULL
    AND julianday(s.expires_at)>julianday('now')) THEN ?2 ELSE NULL END,
    ?3,?4,'{}',strftime('%Y-%m-%dT%H:%M:%fZ','now'))";

pub struct Identity {
    pub id: Value,
    pub session: String,
    pub(super) username: Value,
    pub(super) expires: Value,
    pub(super) csrf: String,
}

impl Identity {
    pub fn public(&self) -> Value {
        json!({
            "admin": { "id": self.id, "username": self.username },
            "expiresAt": self.expires,
            "csrfToken": self.csrf
        })
    }

    pub fn audit(
        &self,
        db: &Db,
        action: &str,
        resource: &str,
        id: &str,
    ) -> Result<worker::D1PreparedStatement> {
        db.sql(
            AUDIT,
            &[
                self.id.clone(),
                json!(action),
                json!(resource),
                json!(id),
                json!(self.session),
            ],
        )
    }
}

#[cfg(all(test, not(target_arch = "wasm32")))]
#[path = "../../../../tests/account/rotation.rs"]
mod tests;
