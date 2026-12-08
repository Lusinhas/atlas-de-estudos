use serde_json::{Map, Value, json};
use worker::D1PreparedStatement;

use super::section::Section;
use crate::{
    platform::{
        cache::{self, Memo},
        store::Db,
    },
    transport::response::Result,
};

static MEMO: Memo = Memo::new(cache::LIFETIME);

const READ: &str = "SELECT section, visible FROM site_sections";

const PENDING: &str = "SELECT 1 FROM site_sections WHERE section=?1 AND visible<>?2";

const UPDATE: &str = "
    UPDATE site_sections
    SET visible = ?2, updated_at = unixepoch()
    WHERE section = ?1
";

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub(crate) struct Visibility([bool; Section::ALL.len()]);

impl Visibility {
    pub(crate) fn open() -> Self {
        Self([true; Section::ALL.len()])
    }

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

    pub(crate) fn from_rows(rows: &[Value]) -> Self {
        let mut view = Self::open();

        for row in rows {
            let section = row["section"].as_str().and_then(Section::parse);

            if let Some(section) = section {
                view.0[section as usize] = row["visible"] != 0;
            }
        }

        view
    }

    pub(crate) fn shows(self, section: Section) -> bool {
        self.0[section as usize]
    }

    pub(crate) fn admits(self, owners: &[Section]) -> bool {
        owners.is_empty() || owners.iter().any(|section| self.shows(*section))
    }

    pub(crate) fn restricts(self, owners: &[Section]) -> bool {
        if owners.is_empty() {
            return Section::ALL.into_iter().any(|section| !self.shows(section));
        }

        !self.admits(owners)
    }

    pub(crate) fn resolve(self, owners: &[Section], staff: bool) -> Option<Self> {
        let view = if staff { Self::open() } else { self };

        view.admits(owners).then_some(view)
    }

    pub(crate) fn public(self) -> Value {
        let visible: Map<String, Value> = Section::ALL
            .into_iter()
            .map(|section| (section.key().to_owned(), json!(self.shows(section))))
            .collect();

        json!({ "visible": visible })
    }

    pub(crate) fn listing(self) -> Value {
        let sections: Vec<Value> = Section::ALL
            .into_iter()
            .map(|section| {
                json!({
                    "key": section.key(),
                    "visible": self.shows(section)
                })
            })
            .collect();

        json!({ "sections": sections })
    }
}

pub(super) fn change(
    db: &Db,
    section: Section,
    visible: bool,
) -> Result<[D1PreparedStatement; 2]> {
    let values = [json!(section.key()), json!(visible)];

    Ok([db.guard(PENDING, &values)?, db.sql(UPDATE, &values)?])
}
