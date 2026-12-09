use serde_json::{Value, json};

use crate::services::accounts::session::Identity;
use atlas_infrastructure::queries::Db;
use atlas_interface::models::{Failure, Result};

pub(crate) const CLAIM_CHALLENGE: &str = "DELETE FROM student_mfa_challenges
         WHERE token_hash=? AND student_id=? AND purpose=? AND origin=?
         AND expires_at>unixepoch() RETURNING payload";

pub(crate) async fn save(
    db: &Db,
    student: &Identity,
    purpose: &str,
    origin: &str,
    payload: Value,
) -> Result<()> {
    db.run(
        "INSERT INTO student_mfa_challenges
         (token_hash,student_id,purpose,origin,payload,expires_at)
         VALUES (?,?,?,?,?,unixepoch()+300)
         ON CONFLICT(token_hash,purpose) DO UPDATE SET
         origin=excluded.origin,payload=excluded.payload,expires_at=excluded.expires_at",
        &[json!(student.token_hash), json!(student.id), json!(purpose),
            json!(origin), payload],
    ).await
}

pub(crate) async fn consume(
    db: &Db,
    student: &Identity,
    purpose: &str,
    origin: &str,
) -> Result<Value> {
    let row = db
        .one(
            CLAIM_CHALLENGE,
            &[
                json!(student.token_hash),
                json!(student.id),
                json!(purpose),
                json!(origin),
            ],
        )
        .await?
        .ok_or_else(Failure::denied)?;

    serde_json::from_str(row["payload"].as_str().ok_or_else(Failure::denied)?)
        .map_err(|_| Failure::denied())
}

#[cfg(all(test, not(target_arch = "wasm32")))]
mod tests {
    use rusqlite::{Connection, OptionalExtension};

    use super::super::attempts::COUNT_ATTEMPT;
    use super::CLAIM_CHALLENGE;
    use crate::queries::fixture::database;
    use crate::services::accounts::totp::CLAIM_TICK;

    #[test]
    fn expires_and_consumes_challenges_for_the_exact_session_user_and_origin() {
        let db = storage();
        db.execute_batch(
            "INSERT INTO student_mfa_challenges VALUES
             ('session','student','passkey-login','https://atlas.example','{}',unixepoch()+60),
             ('other','student','passkey-login','https://atlas.example','{}',unixepoch()-1);",
        )
        .unwrap();

        let origin = "https://atlas.example";
        assert!(claim(&db, "other", "student", origin).is_none());
        assert!(claim(&db, "session", "other", origin).is_none());
        assert!(claim(&db, "session", "student", "https://evil.example").is_none());
        assert_eq!(claim(&db, "session", "student", origin), Some("{}".into()));
        assert!(claim(&db, "session", "student", origin).is_none());
    }

    #[test]
    fn consumes_only_current_totp_ticks_once_for_the_enrolled_secret() {
        let db = storage();
        db.execute(
            "INSERT INTO student_totp VALUES ('student','encrypted',0)",
            [],
        )
        .unwrap();

        let current: i64 = db
            .query_row("SELECT unixepoch()/30", [], |row| row.get(0))
            .unwrap();
        let accept = |tick, secret: &str| {
            db.query_row(CLAIM_TICK, (tick, "student", secret), |row| {
                row.get::<_, String>(0)
            })
            .optional()
            .unwrap()
        };

        assert_eq!(accept(current - 3, "encrypted"), None);
        assert_eq!(accept(current + 3, "encrypted"), None);
        assert_eq!(accept(current, "previous-secret"), None);
        assert_eq!(accept(current, "encrypted"), Some("student".into()));
        assert_eq!(accept(current, "encrypted"), None);
        assert_eq!(accept(current + 1, "encrypted"), Some("student".into()));
    }

    #[test]
    fn bounds_attempts_across_sessions_and_resets_at_the_next_window() {
        let db = storage();
        let attempt = || {
            db.query_row(COUNT_ATTEMPT, ["student"], |row| row.get::<_, u32>(0))
                .optional()
                .unwrap()
        };

        for count in 1..=8 {
            assert_eq!(attempt(), Some(count));
        }

        assert_eq!(attempt(), None);
        db.execute("UPDATE student_mfa_attempts SET window=window-1", [])
            .unwrap();
        assert_eq!(attempt(), Some(1));
    }

    fn claim(
        db: &Connection,
        token: &str,
        student: &str,
        origin: &str,
    ) -> Option<String> {
        db.query_row(
            CLAIM_CHALLENGE,
            (token, student, "passkey-login", origin),
            |row| row.get(0),
        )
        .optional()
        .unwrap()
    }

    fn storage() -> Connection {
        let db = database();
        db.execute_batch(
            "INSERT INTO student_users(id,email,password_hash) VALUES
                 ('student','student@example.test','test-only'),
                 ('other','other@example.test','test-only');
             INSERT INTO student_sessions(token_hash,student_id,level,expires_at) VALUES
                 ('session','student','pending',unixepoch()+300),
                 ('other','student','pending',unixepoch()+300);",
        )
        .unwrap();

        db
    }
}
