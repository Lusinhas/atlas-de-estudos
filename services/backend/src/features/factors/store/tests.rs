use rusqlite::{Connection, OptionalExtension};

use super::super::totp::CLAIM_TICK;
use super::attempts::COUNT_ATTEMPT;
use super::challenge::CLAIM_CHALLENGE;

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

fn claim(db: &Connection, token: &str, student: &str, origin: &str) -> Option<String> {
    db.query_row(
        CLAIM_CHALLENGE,
        (token, student, "passkey-login", origin),
        |row| row.get(0),
    )
    .optional()
    .unwrap()
}

fn storage() -> Connection {
    let db = Connection::open_in_memory().unwrap();
    db.execute_batch("PRAGMA foreign_keys=ON;").unwrap();
    db.execute_batch(include_str!("../../../../migrations/0115_students.sql"))
        .unwrap();
    db.execute_batch(include_str!("../../../../migrations/0116_mfa.sql"))
        .unwrap();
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
