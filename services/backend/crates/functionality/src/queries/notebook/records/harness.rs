use rusqlite::{Connection, Result, Row, params};
use serde_json::{Value, json};

use super::cleanup::MARK;
use super::statements::{ADVANCE, ENSURE, ROOM, SAVE, written};
use crate::models::notebook::{Change, QUOTA_BYTES, QUOTA_RECORDS, QUOTA_ROWS};
use crate::queries::fixture;
use crate::services::notebook::records::locker::tests::locker;
use crate::services::notebook::sync::push::sealed;

pub(crate) const DAY: i64 = 86_400_000;

pub(crate) fn database() -> Connection {
    let db = fixture::database();

    db.execute_batch(
        "INSERT INTO student_users(id,email,password_hash)
         VALUES ('ana','ana@example.invalid','x'),('bia','bia@example.invalid','x')",
    )
    .unwrap();
    db
}

pub(crate) fn note(id: &str, base: u64, text: Option<&str>) -> Change {
    Change {
        id: id.into(),
        collection: "note".into(),
        base,
        payload: text.map(|text| json!({ "text": text })),
    }
}

pub(crate) fn save(
    db: &mut Connection,
    student: &str,
    changes: &[Change],
) -> Result<Vec<Value>> {
    let items = sealed(&locker(student), changes).unwrap();
    let ids = json!(items.iter().map(|item| &item["id"]).collect::<Vec<_>>());
    let count = items.len() as i64;
    let room = format!("SELECT CASE WHEN EXISTS ({ROOM}) THEN 1 ELSE json('') END");
    let quota = [QUOTA_BYTES, QUOTA_RECORDS, QUOTA_ROWS].map(|n| n as i64);
    let tx = db.transaction()?;

    tx.execute(ENSURE, [student])?;
    tx.execute(SAVE, params![student, json!(items).to_string(), 1_000_i64])?;
    tx.query_row(
        &room,
        params![student, quota[0], quota[1], quota[2]],
        |_| Ok(()),
    )?;
    tx.execute(ADVANCE, params![student, count])?;
    let rows = read(&tx, &written(), params![student, ids.to_string(), count])?;
    tx.commit()?;

    Ok(rows)
}

pub(crate) fn read(
    db: &Connection,
    sql: &str,
    args: impl rusqlite::Params,
) -> Result<Vec<Value>> {
    let mut statement = db.prepare(sql)?;
    let names: Vec<String> = statement.column_names().map(str::to_owned).collect();

    statement
        .query_map(args, |row| object(row, &names))?
        .collect()
}

pub(crate) fn object(row: &Row, names: &[String]) -> Result<Value> {
    let mut value = serde_json::Map::new();

    for (index, name) in names.iter().enumerate() {
        let cell = match row.get_ref(index)? {
            rusqlite::types::ValueRef::Integer(number) => json!(number),
            rusqlite::types::ValueRef::Text(text) => {
                json!(String::from_utf8_lossy(text))
            }
            _ => Value::Null,
        };

        value.insert(name.clone(), cell);
    }

    Ok(Value::Object(value))
}

pub(crate) fn usage(db: &Connection, student: &str) -> [i64; 4] {
    db.query_row(
        "SELECT seq,bytes,records,rows FROM student_notebook_usage WHERE student_id=?",
        [student],
        |row| Ok([row.get(0)?, row.get(1)?, row.get(2)?, row.get(3)?]),
    )
    .unwrap()
}

pub(crate) fn purged(db: &Connection, student: &str) -> u64 {
    let mark: i64 = db.query_row(MARK, [student], |row| row.get(0)).unwrap();

    mark.try_into().unwrap()
}
