use rusqlite::params;

#[test]
fn migration_preserves_existing_accounts_and_uniqueness_during_renames() {
    let db = super::records::storage();
    db.execute_batch(include_str!("../../../../../migrations/0122_usernames.sql"))
        .unwrap();
    let unchanged = db
        .query_row(
            "SELECT count(*) FROM student_users WHERE username IS NULL",
            [],
            |row| row.get::<_, i64>(0),
        )
        .unwrap();
    assert_eq!(unchanged, 2);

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
