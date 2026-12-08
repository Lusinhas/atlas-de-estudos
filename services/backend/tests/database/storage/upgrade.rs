use rusqlite::{Connection, Result};

use super::fixture::apply;
use super::schema::migrations;

#[test]
fn upgrade_retires_duplicate_triggers_and_preserves_asset_guards() -> Result<()> {
    let db = Connection::open_in_memory()?;
    let files = migrations();
    let split = files
        .iter()
        .position(|p| p.ends_with("0107_handoff.sql"))
        .unwrap();

    for file in &files[..split] {
        apply(&db, file);
    }

    install_legacy_triggers(&db)?;

    let before = revisions(&db)?;

    db.execute("UPDATE assets SET alt='Arquivo' WHERE id='clip'", [])?;

    let duplicated = revisions(&db)?;

    assert_eq!(duplicated, (before.0 + 2, before.1 + 2));

    for file in &files[split..] {
        apply(&db, file);
    }

    let before = revisions(&db)?;

    db.execute("UPDATE assets SET alt='Mapa' WHERE id='clip'", [])?;

    assert_eq!(revisions(&db)?, (before.0 + 1, before.1 + 1));
    let error = db
        .execute("UPDATE assets SET key='media/b'", [])
        .unwrap_err();

    assert!(error.to_string().contains("reserved media location"));

    Ok(())
}

fn revisions(db: &Connection) -> Result<(i64, i64)> {
    db.query_row(
        "SELECT (SELECT version FROM export_revision),
        (SELECT version FROM asset_catalog_revision)",
        [],
        |row| Ok((row.get(0)?, row.get(1)?)),
    )
}

fn install_legacy_triggers(db: &Connection) -> Result<()> {
    db.execute_batch(
        "INSERT INTO assets(id,key,bucket,mime,created_at)
             VALUES('clip','media/a','atlas','image/png','2026');
         CREATE TRIGGER revision_assets_update AFTER UPDATE ON assets BEGIN
             UPDATE export_revision SET version=version+1;
         END;
         CREATE TRIGGER asset_catalog_revision_update AFTER UPDATE ON assets BEGIN
             UPDATE asset_catalog_revision SET version=version+1;
         END;
         CREATE TRIGGER asset_removal_update BEFORE UPDATE OF key ON assets BEGIN
             SELECT raise(ABORT,'reserved media location');
         END;",
    )
}
