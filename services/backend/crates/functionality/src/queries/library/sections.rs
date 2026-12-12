use serde_json::{Value, json};
use worker::D1PreparedStatement;

use crate::models::library::{Section, Visibility};
use atlas_infrastructure::{
    queries::Db,
    services::cache::{self, Memo},
};
use atlas_interface::models::Result;

static MEMO: Memo = Memo::new(cache::LIFETIME);

const READ: &str = "SELECT section, visible FROM site_sections";

const PENDING: &str = "SELECT 1 FROM site_sections WHERE section=?1 AND visible<>?2";

const UPDATE: &str = "
    UPDATE site_sections
    SET visible = ?2, updated_at = unixepoch()
    WHERE section = ?1
";

impl Visibility {
    pub(crate) async fn load(db: &Db) -> Result<Self> {
        Ok(Self::from_rows(&db.rows(READ, &[]).await?))
    }

    pub(crate) async fn current(db: &Db) -> Result<Self> {
        let now = cache::now();

        if let Some(Value::Array(rows)) = MEMO.get(now) {
            return Ok(Self::from_rows(&rows));
        }

        let rows = db.rows(READ, &[]).await?;

        MEMO.put(now, Value::from(rows.clone()));

        Ok(Self::from_rows(&rows))
    }

    pub(crate) fn forget() {
        MEMO.clear();
    }
}

pub(crate) fn change(
    db: &Db,
    section: Section,
    visible: bool,
) -> Result<[D1PreparedStatement; 2]> {
    let values = [json!(section.key()), json!(visible)];

    Ok([db.guard(PENDING, &values)?, db.sql(UPDATE, &values)?])
}

#[cfg(all(test, not(target_arch = "wasm32")))]
mod tests {
    use rusqlite::Connection;
    use serde_json::{Value, json};

    use crate::{
        models::library::{Section, Visibility},
        queries::fixture,
    };

    const MIGRATION: &str = include_str!("../../../../../migrations/0124_sections.sql");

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
        let db = fixture::database();
        let rows = stored(&db);
        let keys: Vec<_> = rows.iter().map(|row| row["section"].clone()).collect();
        let expected: Vec<_> = Section::ALL.iter().map(|s| json!(s.key())).collect();

        assert_eq!(keys, expected);
        assert_eq!(Visibility::from_rows(&rows), Visibility::open());
    }

    #[test]
    fn reapplying_the_migration_keeps_the_saved_choices() {
        let db = fixture::database();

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
        let db = fixture::database();

        for sql in [
            "INSERT INTO site_sections(section) VALUES('home')",
            "INSERT INTO site_sections(section) VALUES('lessons')",
            "UPDATE site_sections SET visible=2 WHERE section='lessons'",
            "UPDATE site_sections SET visible=NULL WHERE section='lessons'",
        ] {
            assert!(db.execute(sql, []).is_err(), "{sql}");
        }
    }
}
