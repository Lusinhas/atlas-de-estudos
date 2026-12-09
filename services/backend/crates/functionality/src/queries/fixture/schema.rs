use rusqlite::Connection;
use std::path::PathBuf;

pub(crate) fn database() -> Connection {
    let db = Connection::open_in_memory().unwrap();

    db.execute_batch("PRAGMA foreign_keys = ON").unwrap();

    for file in migrations() {
        db.execute_batch(&std::fs::read_to_string(file).unwrap())
            .unwrap();
    }

    db
}

fn migrations() -> Vec<PathBuf> {
    let mut files: Vec<_> =
        std::fs::read_dir(concat!(env!("CARGO_MANIFEST_DIR"), "/../../migrations"))
            .unwrap()
            .map(|entry| entry.unwrap().path())
            .filter(|path| path.extension().is_some_and(|ext| ext == "sql"))
            .collect();

    files.sort();
    files
}
