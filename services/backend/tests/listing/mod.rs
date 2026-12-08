mod courses;
mod exams;
mod plans;
mod writing;

use rusqlite::{Connection, Params, types::ValueRef};
use serde_json::{Map, Value, json};

use crate::platform::store::decode;

fn database() -> Connection {
    let db = Connection::open_in_memory().unwrap();
    let mut files: Vec<_> = std::fs::read_dir("migrations")
        .unwrap()
        .map(|entry| entry.unwrap().path())
        .filter(|path| path.extension().is_some_and(|ext| ext == "sql"))
        .collect();

    files.sort();
    db.execute_batch("PRAGMA foreign_keys = ON").unwrap();

    for file in files {
        db.execute_batch(&std::fs::read_to_string(file).unwrap())
            .unwrap();
    }

    db
}

fn rows(db: &Connection, sql: &str, args: impl Params) -> Vec<Value> {
    let mut statement = db.prepare(sql).unwrap();
    let names: Vec<String> = statement.column_names().map(str::to_owned).collect();

    statement
        .query_map(args, |row| {
            let mut map = Map::new();

            for (index, name) in names.iter().enumerate() {
                map.insert(name.clone(), cell(row.get_ref(index)?));
            }

            Ok(decode(Value::Object(map)))
        })
        .unwrap()
        .collect::<Result<_, _>>()
        .unwrap()
}

fn cell(value: ValueRef) -> Value {
    match value {
        ValueRef::Integer(number) => json!(number),
        ValueRef::Real(number) => json!(number),
        ValueRef::Text(text) => json!(String::from_utf8_lossy(text)),
        _ => Value::Null,
    }
}

fn tally(facet: &Value, key: &str) -> Vec<String> {
    facet
        .as_array()
        .unwrap()
        .iter()
        .map(|entry| {
            let value = &entry[key];
            let label = value
                .as_str()
                .map_or_else(|| value.to_string(), str::to_owned);

            format!("{label}:{}", entry["count"])
        })
        .collect()
}

fn institutions(db: &Connection) {
    db.execute_batch(
        "INSERT INTO institutions VALUES
             ('fuvest','fuvest','Fundação Universitária','Fuvest','2026'),
             ('unicamp','unicamp','Universidade de Campinas','Unicamp','2026'),
             ('banca','banca-local','Banca de integração','BL','2026')",
    )
    .unwrap();
}
