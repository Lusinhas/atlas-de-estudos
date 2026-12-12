use rusqlite::Connection;

use super::count;
use crate::storage::{apply, migrations};

#[test]
fn migration_defaults_old_accounts_and_role_changes_revoke_sessions() {
    let db = Connection::open_in_memory().unwrap();
    let files = migrations();
    let split = files
        .iter()
        .position(|path| path.ends_with("0117_roles.sql"))
        .unwrap();

    db.execute_batch("PRAGMA foreign_keys = ON").unwrap();

    for file in &files[..split] {
        apply(&db, file);
    }

    db.execute_batch(
        "INSERT INTO student_users(id,email,password_hash)
             VALUES('student','student@example.test','test-only');
         INSERT INTO student_sessions(token_hash,student_id,level,expires_at)
             VALUES('session','student','full',unixepoch()+600);",
    )
    .unwrap();

    for file in &files[split..] {
        apply(&db, file);
    }

    let role: String = db
        .query_row(
            "SELECT role FROM student_users WHERE id='student'",
            [],
            |row| row.get(0),
        )
        .unwrap();
    assert_eq!(role, "student");
    assert!(
        db.execute("UPDATE student_users SET role='owner'", [])
            .is_err()
    );

    db.execute("UPDATE student_users SET role='editor'", [])
        .unwrap();
    assert_eq!(count(&db, "SELECT count(*) FROM student_sessions"), 0);
}
