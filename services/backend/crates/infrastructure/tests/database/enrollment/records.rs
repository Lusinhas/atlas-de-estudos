use rusqlite::Connection;

const MIGRATION: &str = include_str!("../../../../../migrations/0115_students.sql");

#[test]
fn confirming_an_address_consumes_all_its_verification_tokens() {
    let db = storage();
    db.execute_batch(
        "INSERT INTO student_verifications VALUES
         ('accepted','student',unixepoch()+1800),
         ('parallel','student',unixepoch()+1800),
         ('separate','other',unixepoch()+1800);
         UPDATE student_users SET email_verified=1 WHERE id='student';",
    )
    .unwrap();

    assert_eq!(count(&db, "student_verifications", "student"), 0);
    assert_eq!(count(&db, "student_verifications", "other"), 1);
}

#[test]
fn disabling_and_reenabling_does_not_restore_revoked_sessions_or_tokens() {
    let db = storage();
    db.execute_batch(
        "INSERT INTO student_sessions(token_hash,student_id,level,expires_at)
             VALUES ('full','student','full',unixepoch()+600),
                    ('pending','student','pending',unixepoch()+600),
                    ('untouched','other','full',unixepoch()+600);
         INSERT INTO student_verifications VALUES
             ('confirmation','student',unixepoch()+1800);
         UPDATE student_users SET disabled=1 WHERE id='student';
         UPDATE student_users SET disabled=0 WHERE id='student';",
    )
    .unwrap();

    assert_eq!(count(&db, "student_sessions", "student"), 0);
    assert_eq!(count(&db, "student_sessions", "other"), 1);
    assert_eq!(count(&db, "student_verifications", "student"), 0);
}

pub(super) fn storage() -> Connection {
    let db = Connection::open_in_memory().unwrap();
    db.execute_batch("PRAGMA foreign_keys=ON;").unwrap();
    db.execute_batch(MIGRATION).unwrap();
    db.execute_batch(MIGRATION).unwrap();
    db.execute_batch(
        "INSERT INTO student_users(id,email,password_hash) VALUES
         ('student','student@example.test','test-only'),
         ('other','other@example.test','test-only');",
    )
    .unwrap();
    db
}

fn count(db: &Connection, table: &str, id: &str) -> i64 {
    db.query_row(
        &format!("SELECT count(*) FROM {table} WHERE student_id=?1"),
        [id],
        |row| row.get(0),
    )
    .unwrap()
}
