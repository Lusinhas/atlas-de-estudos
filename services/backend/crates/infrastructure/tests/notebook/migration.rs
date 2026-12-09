use super::fixture::{tables, upgraded};
use crate::storage::catalog;

#[test]
fn a_new_database_has_account_notebooks_and_no_vaults() {
    let db = catalog().unwrap();

    assert_eq!(
        tables(&db),
        [
            "student_notebook",
            "student_notebook_added",
            "student_notebook_changed",
            "student_notebook_changes",
            "student_notebook_purged",
            "student_notebook_removed",
            "student_notebook_tombstones",
            "student_notebook_usage",
        ]
    );
}

#[test]
fn upgrading_a_populated_database_removes_the_vaults_and_keeps_accounts() {
    let db = upgraded();
    let names = tables(&db);

    assert!(names.iter().all(|name| !name.starts_with("vault")));
    assert!(!names.contains(&"atlas_sync_sequence".to_owned()));

    db.execute_batch(
        "INSERT INTO student_notebook_usage(student_id) VALUES ('ana');
         INSERT INTO student_notebook
             (student_id,record_id,collection,payload,size,version,seq,updated_at)
         VALUES ('ana','a','note','cifra',5,1,1,1);",
    )
    .unwrap();

    let usage: (i64, i64) = db
        .query_row(
            "SELECT bytes,records FROM student_notebook_usage WHERE student_id='ana'",
            [],
            |row| Ok((row.get(0)?, row.get(1)?)),
        )
        .unwrap();

    assert_eq!(usage, (5, 1));
}

#[test]
fn notebook_rows_keep_payloads_only_while_alive() {
    let db = upgraded();
    let insert = "INSERT INTO student_notebook
        (student_id,record_id,collection,payload,size,version,seq,updated_at,deleted)
        VALUES ('ana',?1,'note',?2,0,1,?3,1,?4)";

    assert!(db.execute(insert, ("a", None::<String>, 1, 0)).is_err());
    assert!(db.execute(insert, ("b", Some("cifra"), 2, 1)).is_err());
    assert!(db.execute(insert, ("c", None::<String>, 3, 1)).is_ok());
    assert!(db.execute(insert, ("d", None::<String>, 3, 1)).is_err());
}
