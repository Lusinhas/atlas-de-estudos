use rusqlite::{Connection, params};

use super::records::storage;
use crate::storage::{apply, migrations};

#[test]
fn migration_preserves_existing_accounts_without_a_username() {
    let db = Connection::open_in_memory().unwrap();
    let files = migrations();
    let split = files
        .iter()
        .position(|path| path.ends_with("0122_usernames.sql"))
        .unwrap();

    db.execute_batch("PRAGMA foreign_keys = ON").unwrap();

    for file in &files[..split] {
        apply(&db, file);
    }

    db.execute_batch(
        "INSERT INTO student_users(id,email,password_hash) VALUES
         ('student','student@example.test','test-only'),
         ('other','other@example.test','test-only');",
    )
    .unwrap();

    for file in &files[split..] {
        apply(&db, file);
    }

    let unchanged = db
        .query_row(
            "SELECT count(*) FROM student_users WHERE username IS NULL",
            [],
            |row| row.get::<_, i64>(0),
        )
        .unwrap();
    assert_eq!(unchanged, 2);
}

#[test]
fn usernames_follow_the_format_and_stay_unique_during_renames() {
    let db = storage();
    let update = "UPDATE student_users SET username=?1 WHERE id=?2";

    for invalid in ["", "ab", "Ana Lu", "João", "a\0bc", &"a".repeat(33)] {
        assert!(db.execute(update, params![invalid, "student"]).is_err());
    }

    let longest = "X".repeat(32);
    db.execute(update, params![longest, "student"]).unwrap();
    assert!(
        db.execute(update, params![longest.to_lowercase(), "other"])
            .is_err()
    );
    db.execute(update, params!["A-._1", "student"]).unwrap();
    db.execute(update, params![longest.to_lowercase(), "other"])
        .unwrap();
}
