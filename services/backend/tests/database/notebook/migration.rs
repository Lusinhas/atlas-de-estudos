use rusqlite::Connection;

use crate::storage::{apply, migrations};

const VAULT: &str = "
    INSERT INTO vaults(id,auth_hash,created_at,last_seen_at)
    VALUES ('cofre','hash','2026','2026');

    INSERT INTO vault_devices(vault_id,device_id,name,last_seen_at,created_at)
    VALUES ('cofre','celular','Celular','2026','2026');

    INSERT INTO vault_records(vault_id,collection,record_id,ciphertext,iv,version,
        updated_at,device_id,server_updated_at)
    VALUES ('cofre','note','a','cifra','iv',1,'2026','celular','2026');

    INSERT INTO student_users(id,email,password_hash)
    VALUES ('ana','ana@example.invalid','x');
";

fn tables(db: &Connection) -> Vec<String> {
    let mut statement = db
        .prepare(
            "SELECT name FROM sqlite_schema
             WHERE name LIKE 'vault%' OR name LIKE 'student_notebook%'
                OR name = 'atlas_sync_sequence'
             ORDER BY name",
        )
        .unwrap();

    statement
        .query_map([], |row| row.get(0))
        .unwrap()
        .collect::<Result<_, _>>()
        .unwrap()
}

fn upgraded() -> Connection {
    let db = Connection::open_in_memory().unwrap();
    let files = migrations();
    let split = files
        .iter()
        .position(|path| path.ends_with("0125_notebook.sql"))
        .unwrap();

    db.execute_batch("PRAGMA foreign_keys = ON").unwrap();

    for file in &files[..split] {
        apply(&db, file);
    }

    db.execute_batch(VAULT).unwrap();

    for file in &files[split..] {
        apply(&db, file);
    }

    db
}

#[test]
fn a_new_database_has_account_notebooks_and_no_vaults() {
    let db = crate::storage::catalog().unwrap();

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
