use rusqlite::{Connection, Result, Row, params};
use serde_json::{Value, json};

use super::super::{
    records::{
        Change, QUOTA_BYTES, QUOTA_RECORDS, QUOTA_ROWS,
        store::{
            ADVANCE, ENSURE, MARK, PURGE, ROOM, SAVE, SETTLE, WIPE, changes, written,
        },
    },
    sync::{pull::current, push::sealed},
};

const DAY: i64 = 86_400_000;

fn database() -> Connection {
    let db = Connection::open_in_memory().unwrap();
    let mut files: Vec<_> = std::fs::read_dir("migrations")
        .unwrap()
        .map(|entry| entry.unwrap().path())
        .collect();

    files.sort();
    db.execute_batch("PRAGMA foreign_keys = ON").unwrap();

    for file in files {
        db.execute_batch(&std::fs::read_to_string(file).unwrap())
            .unwrap();
    }

    db.execute_batch(
        "INSERT INTO student_users(id,email,password_hash)
         VALUES ('ana','ana@example.invalid','x'),('bia','bia@example.invalid','x')",
    )
    .unwrap();
    db
}

fn note(id: &str, base: u64, text: Option<&str>) -> Change {
    Change {
        id: id.into(),
        collection: "note".into(),
        base,
        payload: text.map(|text| json!({ "text": text })),
    }
}

fn save(db: &mut Connection, student: &str, changes: &[Change]) -> Result<Vec<Value>> {
    let items = sealed(&super::locker(student), changes).unwrap();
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

fn read(db: &Connection, sql: &str, args: impl rusqlite::Params) -> Result<Vec<Value>> {
    let mut statement = db.prepare(sql)?;
    let names: Vec<String> = statement.column_names().map(str::to_owned).collect();

    statement
        .query_map(args, |row| object(row, &names))?
        .collect()
}

fn object(row: &Row, names: &[String]) -> Result<Value> {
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

fn usage(db: &Connection, student: &str) -> [i64; 4] {
    db.query_row(
        "SELECT seq,bytes,records,rows FROM student_notebook_usage WHERE student_id=?",
        [student],
        |row| Ok([row.get(0)?, row.get(1)?, row.get(2)?, row.get(3)?]),
    )
    .unwrap()
}

#[test]
fn saving_assigns_versions_and_a_growing_cursor() {
    let mut db = database();
    let first = save(
        &mut db,
        "ana",
        &[note("a", 0, Some("um")), note("b", 0, None)],
    );
    let rows = first.unwrap();

    assert_eq!(rows[0]["written"], 1);
    assert_eq!(
        (rows[0]["version"].clone(), rows[0]["seq"].clone()),
        (json!(1), json!(1))
    );
    assert_eq!(
        (rows[1]["deleted"].clone(), rows[1]["seq"].clone()),
        (json!(1), json!(2))
    );
    assert_eq!(rows[0]["updatedAt"], "1970-01-01T00:00:01.000Z");

    let size = rows[0]["payload"].as_str().unwrap().len() as i64;

    assert_eq!(usage(&db, "ana"), [2, size, 1, 2]);

    let rows = save(&mut db, "ana", &[note("a", 1, Some("dois"))]).unwrap();

    assert_eq!(
        (rows[0]["version"].clone(), rows[0]["seq"].clone()),
        (json!(2), json!(3))
    );
    assert_eq!(usage(&db, "ana")[0], 3);
}

#[test]
fn stale_versions_and_other_collections_keep_the_stored_record() {
    let mut db = database();
    save(&mut db, "ana", &[note("a", 0, Some("um"))]).unwrap();

    let stale = save(&mut db, "ana", &[note("a", 0, Some("outro"))]).unwrap();
    let mut moved = note("a", 1, Some("outro"));
    moved.collection = "progress".into();
    let crossed = save(&mut db, "ana", &[moved]).unwrap();

    for rows in [stale, crossed] {
        assert_eq!(rows[0]["written"], 0);
        assert_eq!(rows[0]["version"], 1);
        assert_eq!(rows[0]["collection"], "note");
    }
}

#[test]
fn each_account_reads_only_its_own_records() {
    let mut db = database();
    save(&mut db, "ana", &[note("a", 0, Some("ana"))]).unwrap();
    save(
        &mut db,
        "bia",
        &[note("a", 0, Some("bia")), note("c", 0, Some("c"))],
    )
    .unwrap();

    let ana = read(&db, &changes(), params!["ana", 0, 100]).unwrap();
    let bia = read(&db, &changes(), params!["bia", 1, 100]).unwrap();

    assert_eq!(ana.len(), 1);
    assert_eq!(bia.len(), 1);
    assert_eq!(bia[0]["id"], "c");
}

#[test]
fn the_account_quota_rolls_back_the_whole_batch() {
    let mut db = database();
    save(&mut db, "ana", &[note("a", 0, Some("um"))]).unwrap();
    db.execute(
        "UPDATE student_notebook_usage SET bytes=? WHERE student_id='ana'",
        [QUOTA_BYTES as i64],
    )
    .unwrap();

    let refused = save(&mut db, "ana", &[note("b", 0, Some("dois"))]).unwrap_err();

    assert!(
        refused
            .to_string()
            .to_lowercase()
            .contains("malformed json")
    );
    assert_eq!(usage(&db, "ana")[0], 1);
    assert_eq!(
        read(&db, &changes(), params!["ana", 0, 100]).unwrap().len(),
        1
    );
}

#[test]
fn erasing_leaves_tombstones_after_the_last_cursor() {
    let mut db = database();
    save(
        &mut db,
        "ana",
        &[note("a", 0, Some("um")), note("b", 0, Some("dois"))],
    )
    .unwrap();

    db.execute(ENSURE, ["ana"]).unwrap();
    db.execute(WIPE, params!["ana", 5_000_i64]).unwrap();
    let cursor: i64 = db.query_row(SETTLE, ["ana"], |row| row.get(0)).unwrap();
    let rows = read(&db, &changes(), params!["ana", 2, 100]).unwrap();

    assert_eq!(cursor, 4);
    assert_eq!(rows.len(), 2);
    assert!(
        rows.iter()
            .all(|row| row["deleted"] == 1 && row["payload"].is_null())
    );
    assert!(rows.iter().all(|row| row["version"] == 2));
    assert_eq!(usage(&db, "ana"), [4, 0, 0, 2]);
}

#[test]
fn old_tombstones_expire_and_account_removal_cascades() {
    let mut db = database();
    save(
        &mut db,
        "ana",
        &[note("a", 0, None), note("b", 0, Some("dois"))],
    )
    .unwrap();
    save(&mut db, "bia", &[note("c", 0, Some("tres"))]).unwrap();

    db.execute(PURGE, [1_000 + 91 * DAY]).unwrap();

    assert_eq!(
        read(&db, &changes(), params!["ana", 0, 100]).unwrap().len(),
        1
    );
    assert_eq!(usage(&db, "ana")[3], 1);
    assert_eq!(purged(&db, "ana"), 1);
    assert_eq!(purged(&db, "bia"), 0);

    db.execute("DELETE FROM student_users WHERE id='ana'", [])
        .unwrap();
    let left: i64 = db
        .query_row(
            "SELECT (SELECT count(*) FROM student_notebook WHERE student_id='ana')
                + (SELECT count(*) FROM student_notebook_usage WHERE student_id='ana')",
            [],
            |row| row.get(0),
        )
        .unwrap();

    assert_eq!(left, 0);
    assert_eq!(
        read(&db, &changes(), params!["bia", 0, 100]).unwrap().len(),
        1
    );
}

#[test]
fn cursors_before_the_last_purged_deletion_must_reset() {
    let mut db = database();
    let notes = [
        note("a", 0, None),
        note("b", 0, Some("dois")),
        note("c", 0, None),
    ];
    save(&mut db, "ana", &notes).unwrap();

    db.execute(PURGE, [1_000 + 91 * DAY]).unwrap();
    let mark = purged(&db, "ana");
    let expired = current(2, mark).unwrap_err();

    assert_eq!(mark, 3);
    assert_eq!((expired.0, expired.1), (409, "CURSOR_EXPIRED"));
    assert!(current(0, mark).is_ok());
    assert!(current(3, mark).is_ok());
    assert!(current(9, mark).is_ok());
}

fn purged(db: &Connection, student: &str) -> u64 {
    let mark: i64 = db.query_row(MARK, [student], |row| row.get(0)).unwrap();

    mark.try_into().unwrap()
}
