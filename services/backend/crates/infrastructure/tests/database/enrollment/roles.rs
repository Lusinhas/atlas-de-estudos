use std::time::{Duration, SystemTime, UNIX_EPOCH};

use rusqlite::Connection;

const ACCOUNTS: &str = include_str!("../../../../../migrations/0115_students.sql");
const ROLES: &str = include_str!("../../../../../migrations/0117_roles.sql");

#[test]
fn migration_defaults_old_accounts_and_role_changes_revoke_sessions() {
    let db = Connection::open_in_memory().unwrap();
    db.execute_batch(ACCOUNTS).unwrap();
    db.execute_batch(
        "INSERT INTO student_users(id,email,password_hash)
             VALUES('student','student@example.test','test-only');
         INSERT INTO student_sessions(token_hash,student_id,level,expires_at)
             VALUES('session','student','full',unixepoch()+600);",
    )
    .unwrap();
    db.execute_batch(ROLES).unwrap();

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

#[test]
fn concurrent_demotion_and_disabling_preserve_one_active_admin() {
    let id = SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .unwrap()
        .as_nanos();
    let path = std::env::temp_dir()
        .join(format!("atlas-roles-{}-{id}.sqlite", std::process::id()));
    let db = Connection::open(&path).unwrap();
    db.execute_batch(ACCOUNTS).unwrap();
    db.execute_batch(ROLES).unwrap();
    db.execute_batch(
        "INSERT INTO student_users(id,email,password_hash,role) VALUES
        ('first','first@example.test','test-only','admin'),
        ('second','second@example.test','test-only','admin');",
    )
    .unwrap();

    let operations = [
        "UPDATE student_users SET role='editor' WHERE id='first'",
        "UPDATE student_users SET disabled=1 WHERE id='second'",
    ];
    let updates = std::thread::scope(|scope| {
        let jobs = operations.map(|query| {
            let path = &path;
            scope.spawn(move || {
                let db = Connection::open(path).unwrap();
                db.busy_timeout(Duration::from_secs(5)).unwrap();
                db.execute(query, [])
            })
        });
        jobs.map(|job| job.join().unwrap())
    });

    assert_eq!(updates.iter().filter(|value| value.is_ok()).count(), 1);
    let error = updates.into_iter().find_map(Result::err).unwrap();
    assert!(error.to_string().contains("LAST_ADMIN"));
    assert_eq!(
        count(
            &db,
            "SELECT count(*) FROM student_users WHERE role='admin' AND disabled=0"
        ),
        1
    );
    drop(db);
    std::fs::remove_file(path).unwrap();
}

#[test]
fn unverified_admin_cannot_replace_the_last_verified_admin_when_required() {
    let db = Connection::open_in_memory().unwrap();
    db.execute_batch(ACCOUNTS).unwrap();
    db.execute_batch(ROLES).unwrap();
    db.execute_batch(
        "INSERT INTO student_users(id,email,password_hash,role,email_verified) VALUES
        ('first','first@example.test','test-only','admin',1),
        ('second','second@example.test','test-only','admin',0);
         UPDATE student_settings SET email_verification_required=1 WHERE id=1;",
    )
    .unwrap();

    let disable = "UPDATE student_users SET disabled=1 WHERE id='first'";
    let error = db.execute(disable, []).unwrap_err();
    assert!(error.to_string().contains("LAST_ADMIN"));
    db.execute(
        "UPDATE student_users SET email_verified=1 WHERE id='second'",
        [],
    )
    .unwrap();
    assert_eq!(db.execute(disable, []).unwrap(), 1);
}

fn count(db: &Connection, query: &str) -> i64 {
    db.query_row(query, [], |row| row.get(0)).unwrap()
}
