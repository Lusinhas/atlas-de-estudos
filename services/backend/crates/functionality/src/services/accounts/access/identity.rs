use atlas_infrastructure::data::store::Db;
use atlas_interface::response::Result;
use serde_json::{Value, json};

const AUDIT: &str = "INSERT INTO admin_audit_log
    (id,admin_id,action,resource_type,resource_id,metadata,created_at)
    VALUES (lower(hex(randomblob(16))),?1,CASE WHEN EXISTS (
    SELECT 1 FROM admin_sessions s JOIN admin_users u ON s.admin_id=u.id
    WHERE s.id=?5 AND u.id=?1 AND u.disabled=0 AND s.revoked_at IS NULL
    AND julianday(s.expires_at)>julianday('now')
    AND EXISTS(SELECT 1 FROM student_settings WHERE id=1 AND coalesce(?6,access_required)=0))
    THEN ?2 ELSE NULL END,
    ?3,?4,'{}',strftime('%Y-%m-%dT%H:%M:%fZ','now'))";

pub struct Identity {
    pub id: Value,
    pub session: String,
    pub(crate) role: String,
    pub(crate) student: bool,
    pub(crate) access_override: Option<bool>,
    pub(crate) email_override: Option<bool>,
    pub(crate) management: bool,
    pub(crate) username: Value,
    pub(crate) expires: Value,
    pub(crate) csrf: String,
}

impl Identity {
    pub(crate) fn replace_student_session(&mut self, token_hash: String) {
        self.csrf = crate::services::accounts::access::delegated::csrf(&token_hash);
        self.session = token_hash;
    }

    pub fn public(&self) -> Value {
        json!({
            "admin": {
                "id": self.id,
                "username": self.username,
                "role": self.role
            },
            "studentSession": self.student,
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
        let mut params = vec![
            self.id.clone(),
            json!(action),
            json!(resource),
            json!(id),
            json!(self.session),
        ];
        let sql = if self.student {
            params.push(json!(self.management));
            params.push(json!(self.access_override));
            params.push(json!(self.email_override));
            crate::services::accounts::access::delegated::AUDIT
        } else {
            params.push(json!(self.access_override));
            AUDIT
        };

        db.sql(sql, &params)
    }
}

#[cfg(all(test, not(target_arch = "wasm32")))]
#[path = "../../../../../../tests/account/rotation.rs"]
mod tests;
