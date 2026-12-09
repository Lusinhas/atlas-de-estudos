use serde_json::{Value, json};
use worker::{D1PreparedStatement, Env};

use crate::queries::accounts::site::record::{Brand, State};
use crate::services::accounts::{access::Identity, site::plan::Plan};
use atlas_infrastructure::data::store::Db;
use atlas_interface::response::Result;

pub(crate) const CURRENT: &str = "
    SELECT 1 FROM site_identity
    WHERE id = 1
        AND name = ?1
        AND short_name = ?2
        AND icon_key IS ?3
        AND updated_at = ?4
";

pub(crate) const SAVE: &str = "
    UPDATE site_identity
    SET name = ?1,
        short_name = ?2,
        icon_key = ?3,
        updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now'),
        updated_by = ?4
    WHERE id = 1
";

pub(crate) async fn statements(
    env: &Env,
    db: &Db,
    admin: &Identity,
    current: &Brand,
    plan: Plan,
) -> Result<Vec<D1PreparedStatement>> {
    let mut statements = vec![current.guard(db)?];

    if let Some(image) = plan.image {
        statements.push(crate::queries::accounts::site::store::register(db, &image)?);
        crate::queries::accounts::site::store::put(env, image).await?;
    }

    for (field, action) in plan.edits {
        statements.push(admin.audit(db, action, "site_identity", field)?);
    }

    statements.push(plan.next.save(db, &admin.id)?);
    Ok(statements)
}

impl Brand {
    fn guard(&self, db: &Db) -> Result<D1PreparedStatement> {
        let values = [
            json!(self.state.name),
            json!(self.state.short_name),
            json!(self.state.icon),
            json!(self.updated_at),
        ];

        db.guard(CURRENT, &values)
    }
}

impl State {
    fn save(&self, db: &Db, by: &Value) -> Result<D1PreparedStatement> {
        let values = [
            json!(self.name),
            json!(self.short_name),
            json!(self.icon),
            by.clone(),
        ];

        db.sql(SAVE, &values)
    }
}

#[cfg(all(test, not(target_arch = "wasm32")))]
mod tests {
    use rusqlite::{Connection, params};

    use super::{CURRENT, SAVE};
    use crate::queries::accounts::site::store::ORPHANS;

    const MIGRATION: &str =
        include_str!("../../../../../../migrations/0128_identity.sql");

    const KEY: &str =
        "0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef";

    const SPARE: &str =
        "fedcba9876543210fedcba9876543210fedcba9876543210fedcba9876543210";

    fn database() -> Connection {
        crate::queries::fixture::database()
    }

    fn icon(
        db: &Connection,
        key: &str,
        mime: &str,
        side: i64,
    ) -> rusqlite::Result<usize> {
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
        let stamp = "2000-01-01T00:00:00.000Z";

        db.execute("UPDATE site_identity SET updated_at = ?1", [stamp])
            .unwrap();
        assert!(current(&db, None, stamp));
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

        assert!(!current(&db, None, stamp));
        assert!(current(&db, None, &saved.0));
        assert_eq!(saved.1, "admin");
    }

    #[test]
    fn the_sweep_removes_only_old_icons_out_of_use() {
        let db = database();
        let used = format!("{KEY}.png");
        let stale = format!("{SPARE}.webp");
        let fresh = format!("{SPARE}.png");
        let age = "UPDATE site_icons SET created_at = '2000-01-01T00:00:00.000Z' WHERE key <> ?1";

        for (key, mime) in [
            (&used, "image/png"),
            (&stale, "image/webp"),
            (&fresh, "image/png"),
        ] {
            icon(&db, key, mime, 256).unwrap();
        }

        db.execute("UPDATE site_identity SET icon_key = ?1", [&used])
            .unwrap();
        db.execute(age, [&fresh]).unwrap();

        let mut statement = db.prepare(ORPHANS).unwrap();
        let removed: Vec<String> = statement
            .query_map([], |row| row.get(0))
            .unwrap()
            .map(Result::unwrap)
            .collect();
        let left: i64 = db
            .query_row("SELECT count(*) FROM site_icons", [], |row| row.get(0))
            .unwrap();

        assert_eq!(removed, [stale]);
        assert_eq!(left, 2);
    }
}
