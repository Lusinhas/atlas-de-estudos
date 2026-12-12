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

pub(super) fn tables(db: &Connection) -> Vec<String> {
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

pub(super) fn upgraded() -> Connection {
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
