mod archive;
mod fields;
mod icons;
mod ledger;

use rusqlite::{Connection, params_from_iter, types::Value as Sql};
use serde_json::Value;

use crate::features::archive::restore::Command;

const ASSET: &str = "INSERT INTO assets(id,key,bucket,mime,alt,created_at)
    VALUES ('icone','media/icone.png','MEDIA','image/png','Frasco','2026')";

fn database() -> Connection {
    let db = Connection::open_in_memory().unwrap();
    let mut files = std::fs::read_dir("migrations")
        .unwrap()
        .map(|entry| entry.unwrap().path())
        .filter(|path| path.extension().is_some_and(|ext| ext == "sql"))
        .collect::<Vec<_>>();

    files.sort();
    db.execute_batch("PRAGMA foreign_keys = ON").unwrap();

    for file in files {
        db.execute_batch(&std::fs::read_to_string(file).unwrap())
            .unwrap();
    }

    db.execute_batch(ASSET).unwrap();
    db
}

fn run(db: &Connection, commands: &[Command]) {
    for (sql, args) in commands {
        db.execute(sql, params_from_iter(args.iter().map(bind)))
            .unwrap();
    }
}

fn bind(value: &Value) -> Sql {
    match value {
        Value::Null => Sql::Null,
        Value::Bool(flag) => Sql::Integer(i64::from(*flag)),
        Value::Number(number) => number
            .as_i64()
            .map_or_else(|| Sql::Real(number.as_f64().unwrap()), Sql::Integer),
        Value::String(text) => Sql::Text(text.clone()),
        other => Sql::Text(other.to_string()),
    }
}
