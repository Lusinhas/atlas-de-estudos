use std::fs;
use std::path::PathBuf;

use rusqlite::Connection;

pub(crate) fn database() -> Connection {
    let db = Connection::open_in_memory().unwrap();

    install(&db);
    db
}

pub(crate) fn install(db: &Connection) {
    db.execute_batch("PRAGMA foreign_keys = ON").unwrap();

    for file in migrations() {
        db.execute_batch(&fs::read_to_string(file).unwrap())
            .unwrap();
    }
}

pub(crate) fn migrations() -> Vec<PathBuf> {
    let mut files: Vec<_> =
        fs::read_dir(concat!(env!("CARGO_MANIFEST_DIR"), "/../../migrations"))
            .unwrap()
            .map(|entry| entry.unwrap().path())
            .filter(|path| path.extension().is_some_and(|ext| ext == "sql"))
            .collect();

    files.sort();
    files
}
