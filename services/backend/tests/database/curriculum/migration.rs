use rusqlite::{Connection, Result};

use super::upgraded;

const PROTECTED: [(&str, &str); 6] = [
    (
        "UPDATE courses SET icon_preset='flask' WHERE id='c1'",
        "CHECK",
    ),
    (
        "UPDATE courses SET icon_asset_id='ausente' WHERE id='c2'",
        "FOREIGN KEY",
    ),
    ("DELETE FROM assets WHERE id='icone'", "FOREIGN KEY"),
    (
        "UPDATE areas SET slug='mat' WHERE id='matematica'",
        "AREA_SLUG",
    ),
    (
        "INSERT INTO areas(id,slug,name,icon_preset,icon_asset_id,created_at)
         VALUES ('duplo','duplo','Duplo','book','icone','2026')",
        "CHECK",
    ),
    (
        "INSERT INTO areas(id,slug,name,created_at)
         VALUES ('outra','matematica','Outra','2026')",
        "UNIQUE",
    ),
];

#[test]
fn upgrade_derives_named_categories_from_the_areas_in_use() -> Result<()> {
    let db = upgraded();
    let areas = db
        .prepare(
            "SELECT slug,name,position FROM areas WHERE id=slug ORDER BY position",
        )?
        .query_map([], |row| Ok((row.get(0)?, row.get(1)?, row.get(2)?)))?
        .collect::<Result<Vec<(String, String, i64)>>>()?;
    let plain = count(
        &db,
        "SELECT count(*) FROM courses
         WHERE icon_preset IS NULL AND icon_asset_id IS NULL",
    )?;

    assert_eq!(
        areas,
        [
            ("humanas".into(), "Ciências Humanas".into(), 1),
            ("matematica".into(), "Matemática".into(), 3),
            ("natureza".into(), "Ciências da Natureza".into(), 4),
            ("artes visuais".into(), "artes visuais".into(), 5),
        ]
    );
    assert_eq!(plain, 3);
    assert_eq!(count(&db, "SELECT count(*) FROM atlas_offline")?, 0);
    Ok(())
}

#[test]
fn icons_and_category_slugs_are_protected_by_the_schema() -> Result<()> {
    let db = upgraded();

    db.execute_batch(
        "UPDATE courses SET icon_asset_id='icone' WHERE id='c1';
         UPDATE areas SET name='Matemática básica' WHERE id='matematica';",
    )?;

    for (sql, reason) in PROTECTED {
        let error = db.execute(sql, []).unwrap_err().to_string();
        assert!(error.contains(reason), "{sql}: {error}");
    }

    Ok(())
}

#[test]
fn category_changes_invalidate_pending_exports() -> Result<()> {
    let db = upgraded();
    let version = "SELECT version FROM export_revision";
    let before = count(&db, version)?;

    db.execute_batch(
        "INSERT INTO areas(id,slug,name,created_at)
         VALUES ('exatas','exatas','Exatas','2026');
         UPDATE areas SET position=9 WHERE id='exatas';
         DELETE FROM areas WHERE id='exatas';",
    )?;

    assert_eq!(count(&db, version)?, before + 3);
    Ok(())
}

fn count(db: &Connection, sql: &str) -> Result<i64> {
    db.query_row(sql, [], |row| row.get(0))
}
