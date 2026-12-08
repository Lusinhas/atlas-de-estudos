use rusqlite::Connection;

use super::records::storage;

#[test]
fn changing_factors_invalidates_only_the_affected_accounts_reset_challenges() {
    let db = storage();
    for migration in [
        include_str!("../../../../../migrations/0116_mfa.sql"),
        include_str!("../../../../../migrations/0117_roles.sql"),
        include_str!("../../../../../migrations/0118_password_reset.sql"),
        include_str!("../../../../../migrations/0120_recovery_factors.sql"),
    ] {
        db.execute_batch(migration).unwrap();
    }

    challenge(&db, "unrelated", "other");
    for mutation in [
        "INSERT INTO student_totp(student_id,encrypted_secret,last_tick)
         VALUES('student','temporary',-1)",
        "DELETE FROM student_totp WHERE student_id='student'",
        "INSERT INTO student_passkeys(id,student_id,label,credential)
         VALUES('authenticator','student','temporary','{}')",
        "DELETE FROM student_passkeys WHERE student_id='student'",
    ] {
        challenge(&db, "affected", "student");
        db.execute(mutation, []).unwrap();

        assert_eq!(count(&db, "student_password_resets"), 1);
        assert_eq!(count(&db, "student_reset_passkeys"), 1);
    }
}

fn challenge(db: &Connection, token: &str, student: &str) {
    db.execute(
        "INSERT INTO student_password_resets VALUES(?1,?2,unixepoch()+900)",
        (token, student),
    )
    .unwrap();
    db.execute(
        "INSERT INTO student_reset_passkeys VALUES
         (?1,?2,'https://atlas.example.test','test-only',unixepoch()+300)",
        (token, student),
    )
    .unwrap();
}

fn count(db: &Connection, table: &str) -> i64 {
    db.query_row(&format!("SELECT count(*) FROM {table}"), [], |row| {
        row.get(0)
    })
    .unwrap()
}
