use crate::services::accounts::access::delegated;
use atlas_infrastructure::queries::Db;
use atlas_interface::models::Result;
use serde_json::{Value, json};
use worker::D1PreparedStatement;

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
        self.csrf = delegated::csrf(&token_hash);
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
    ) -> Result<D1PreparedStatement> {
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
            delegated::AUDIT
        } else {
            params.push(json!(self.access_override));
            AUDIT
        };

        db.sql(sql, &params)
    }
}

#[cfg(all(test, not(target_arch = "wasm32")))]
mod tests {
    use crate::queries::fixture::database;
    use rusqlite::{Connection, ErrorCode, Result};

    fn account() -> Connection {
        let db = database();
        db.execute("UPDATE student_settings SET access_required=0", [])
            .unwrap();
        db.execute_batch(
            "INSERT INTO admin_users(id,username,created_at)
             VALUES ('owner','editor',CURRENT_TIMESTAMP),('other','peer',CURRENT_TIMESTAMP);
             INSERT INTO admin_sessions
             (id,admin_id,token_hash,csrf_hash,created_at,expires_at,last_used_at)
             VALUES ('session','owner',hex(randomblob(32)),hex(randomblob(32)),
             CURRENT_TIMESTAMP,datetime('now','+1 hour'),CURRENT_TIMESTAMP);",
        )
        .unwrap();

        db
    }

    fn rotate(db: &mut Connection) -> Result<()> {
        let transaction = db.transaction()?;
        transaction.execute(
            super::AUDIT,
            rusqlite::params![
                "owner",
                "change_password",
                "admin_users",
                "owner",
                "session",
                None::<bool>,
            ],
        )?;
        transaction.execute(
            "UPDATE admin_users SET password_hash=hex(randomblob(32)) WHERE id='owner'",
            [],
        )?;
        transaction.commit()
    }

    fn outcome(db: &Connection) -> (bool, u32) {
        db.query_row(
            "SELECT password_hash IS NOT NULL,(SELECT count(*) FROM admin_audit_log)
             FROM admin_users WHERE id='owner'",
            [],
            |row| Ok((row.get(0)?, row.get(1)?)),
        )
        .unwrap()
    }

    #[test]
    fn rotation_commits_for_the_active_session_of_the_enabled_account() {
        let mut db = account();
        rotate(&mut db).unwrap();

        assert_eq!(outcome(&db), (true, 1));
    }

    #[test]
    fn rotation_checks_authority_against_the_state_at_commit() {
        for change in [
            "UPDATE admin_sessions SET revoked_at=CURRENT_TIMESTAMP",
            "UPDATE admin_sessions SET expires_at=CURRENT_TIMESTAMP",
            "UPDATE admin_sessions SET admin_id='other'",
            "UPDATE admin_users SET disabled=1 WHERE id='owner'",
        ] {
            let mut db = account();
            db.execute(change, []).unwrap();

            let error = rotate(&mut db).unwrap_err();
            assert_eq!(
                error.sqlite_error_code(),
                Some(ErrorCode::ConstraintViolation)
            );
            assert_eq!(outcome(&db), (false, 0));
        }
    }
}
