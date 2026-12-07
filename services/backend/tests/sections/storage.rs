use rusqlite::Connection;
use serde_json::{Value, json};

use super::super::{Section, Visibility};

const MIGRATION: &str = include_str!("../../migrations/0124_sections.sql");

fn database() -> Connection {
    let db = Connection::open_in_memory().unwrap();

    db.execute_batch(MIGRATION).unwrap();
    db
}

fn stored(db: &Connection) -> Vec<Value> {
    let mut query = db
        .prepare("SELECT section, visible FROM site_sections ORDER BY rowid")
        .unwrap();
    let rows = query
        .query_map([], |row| {
            Ok(json!({
                "section": row.get::<_, String>(0)?,
                "visible": row.get::<_, i64>(1)?
            }))
        })
        .unwrap();

    rows.map(Result::unwrap).collect()
}

#[test]
fn migration_seeds_every_section_as_visible() {
    let db = database();
    let rows = stored(&db);
    let keys: Vec<_> = rows.iter().map(|row| row["section"].clone()).collect();
    let expected: Vec<_> = Section::ALL.iter().map(|s| json!(s.key())).collect();

    assert_eq!(keys, expected);
    assert_eq!(Visibility::from_rows(&rows), Visibility::open());
}

#[test]
fn reapplying_the_migration_keeps_the_saved_choices() {
    let db = database();

    db.execute(
        "UPDATE site_sections SET visible=0 WHERE section='writing'",
        [],
    )
    .unwrap();
    db.execute_batch(MIGRATION).unwrap();
    let view = Visibility::from_rows(&stored(&db));

    assert_eq!(stored(&db).len(), Section::ALL.len());
    assert!(!view.shows(Section::Writing));
    assert!(view.shows(Section::Lessons));
}

#[test]
fn the_table_accepts_only_known_sections_and_flags() {
    let db = database();

    for sql in [
        "INSERT INTO site_sections(section) VALUES('home')",
        "INSERT INTO site_sections(section) VALUES('lessons')",
        "UPDATE site_sections SET visible=2 WHERE section='lessons'",
        "UPDATE site_sections SET visible=NULL WHERE section='lessons'",
    ] {
        assert!(db.execute(sql, []).is_err(), "{sql}");
    }
}

#[test]
fn missing_or_unknown_rows_leave_sections_visible() {
    let rows = [
        json!({"section": "questions", "visible": 0}),
        json!({"section": "home", "visible": 0}),
    ];
    let view = Visibility::from_rows(&rows);

    assert!(!view.shows(Section::Questions));
    assert!(Section::ALL[2..].iter().all(|section| view.shows(*section)));
    assert!(view.shows(Section::Lessons));
}
