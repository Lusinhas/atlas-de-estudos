use rusqlite::{Connection, Result};

fn account() -> Connection {
    let db = Connection::open_in_memory().unwrap();
    db.execute_batch(include_str!("../../migrations/0101_operations.sql"))
        .unwrap();
    db.execute_batch(include_str!("../../migrations/0115_students.sql"))
        .unwrap();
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
            Some(rusqlite::ErrorCode::ConstraintViolation)
        );
        assert_eq!(outcome(&db), (false, 0));
    }
}
