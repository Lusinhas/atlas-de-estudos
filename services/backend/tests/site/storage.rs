use rusqlite::{Connection, params};

use super::super::identity::write::{CURRENT, SAVE};

const MIGRATION: &str = include_str!("../../migrations/0128_identity.sql");

const KEY: &str = "0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef";

const SPARE: &str = "fedcba9876543210fedcba9876543210fedcba9876543210fedcba9876543210";

fn database() -> Connection {
    let db = Connection::open_in_memory().unwrap();

    db.execute_batch("PRAGMA foreign_keys = ON").unwrap();
    db.execute_batch(MIGRATION).unwrap();
    db
}

fn icon(db: &Connection, key: &str, mime: &str, side: i64) -> rusqlite::Result<usize> {
    db.execute(
        "INSERT INTO site_icons (key, mime, bytes, width, height)
         VALUES (?1, ?2, 1024, ?3, ?3)",
        params![key, mime, side],
    )
}

fn current(db: &Connection, icon: Option<&str>, stamp: &str) -> bool {
    let query = format!("SELECT EXISTS ({CURRENT})");
    let values = params!["Atlas de Estudos", "Atlas", icon, stamp];

    db.query_row(&query, values, |row| row.get(0)).unwrap()
}

#[test]
fn the_migration_seeds_the_default_identity_once() {
    let db = database();

    db.execute("UPDATE site_identity SET short_name = 'Horizonte'", [])
        .unwrap();
    db.execute_batch(MIGRATION).unwrap();

    let (count, name, short, icon): (i64, String, String, Option<String>) = db
        .query_row(
            "SELECT count(*), name, short_name, icon_key FROM site_identity",
            [],
            |row| Ok((row.get(0)?, row.get(1)?, row.get(2)?, row.get(3)?)),
        )
        .unwrap();

    assert_eq!(
        (count, name.as_str(), short.as_str()),
        (1, "Atlas de Estudos", "Horizonte")
    );
    assert_eq!(icon, None);
}

#[test]
fn the_tables_keep_one_identity_and_well_formed_icons() {
    let db = database();
    let long = "é".repeat(61);

    for sql in [
        "INSERT INTO site_identity (id) VALUES (2)".to_owned(),
        "UPDATE site_identity SET name = ''".to_owned(),
        format!("UPDATE site_identity SET name = '{long}'"),
        format!("UPDATE site_identity SET short_name = '{}'", &long[..42]),
    ] {
        assert!(db.execute(&sql, []).is_err(), "{sql}");
    }

    assert!(icon(&db, &format!("{KEY}.png"), "image/png", 192).is_ok());
    assert!(
        icon(
            &db,
            &format!("{}.webp", KEY.to_uppercase()),
            "image/webp",
            512
        )
        .is_err()
    );
    assert!(icon(&db, &format!("{KEY}.jpg"), "image/png", 512).is_err());
    assert!(icon(&db, &format!("{KEY}.svg"), "image/svg+xml", 512).is_err());
    assert!(icon(&db, &format!("{KEY}.webp"), "image/webp", 191).is_err());
}

#[test]
fn the_icon_in_use_cannot_be_deleted() {
    let db = database();
    let used = format!("{KEY}.png");
    let spare = format!("{SPARE}.webp");
    let delete = "DELETE FROM site_icons WHERE key = ?1";
    let assign = "UPDATE site_identity SET icon_key = ?1";

    icon(&db, &used, "image/png", 256).unwrap();
    icon(&db, &spare, "image/webp", 256).unwrap();
    db.execute(assign, [&used]).unwrap();

    assert!(db.execute(delete, [&used]).is_err());
    assert_eq!(db.execute(delete, [&spare]).unwrap(), 1);
    assert!(db.execute(assign, [format!("{KEY}.jpg")]).is_err());

    db.execute(assign, [None::<String>]).unwrap();
    assert_eq!(db.execute(delete, [&used]).unwrap(), 1);
}

#[test]
fn saving_moves_the_stamp_that_guards_concurrent_edits() {
    let db = database();
    let read = "SELECT updated_at FROM site_identity";
    let stamp: String = db.query_row(read, [], |row| row.get(0)).unwrap();

    assert!(current(&db, None, &stamp));
    std::thread::sleep(std::time::Duration::from_millis(5));
    db.execute(
        SAVE,
        params!["Atlas de Estudos", "Atlas", None::<String>, "admin"],
    )
    .unwrap();

    let saved: (String, String) = db
        .query_row(
            "SELECT updated_at, updated_by FROM site_identity",
            [],
            |row| Ok((row.get(0)?, row.get(1)?)),
        )
        .unwrap();

    assert!(!current(&db, None, &stamp));
    assert!(current(&db, None, &saved.0));
    assert_eq!(saved.1, "admin");
}
