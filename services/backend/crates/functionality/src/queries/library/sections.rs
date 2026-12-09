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
