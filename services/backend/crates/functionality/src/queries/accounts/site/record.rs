use serde_json::Value;

use atlas_infrastructure::data::store::{Db, text};
use atlas_interface::response::Result;

pub(crate) const NAME: &str = "Atlas de Estudos";

pub(crate) const SHORT_NAME: &str = "Atlas";

const READ: &str = "
    SELECT s.name, s.short_name, s.icon_key, s.updated_at, s.updated_by, i.width
    FROM site_identity AS s
    LEFT JOIN site_icons AS i ON i.key = s.icon_key
    WHERE s.id = 1
";

#[derive(Clone, Debug, PartialEq, Eq)]
pub(crate) struct State {
    pub(crate) name: String,
    pub(crate) short_name: String,
    pub(crate) icon: Option<String>,
}

pub(crate) struct Brand {
    pub(crate) state: State,
    pub(crate) side: Option<u64>,
    pub(crate) updated_at: String,
    pub(crate) updated_by: Value,
}

impl Brand {
    pub(crate) async fn load(db: &Db) -> Result<Self> {
        let row = db.one(READ, &[]).await?;

        Ok(row.map_or_else(Self::fallback, |row| Self::from_row(&row)))
    }

    fn from_row(row: &Value) -> Self {
        let state = State {
            name: text(row, "name").to_owned(),
            short_name: text(row, "short_name").to_owned(),
            icon: row["icon_key"].as_str().map(str::to_owned),
        };

        Self {
            state,
            side: row["width"].as_u64(),
            updated_at: text(row, "updated_at").to_owned(),
            updated_by: row["updated_by"].clone(),
        }
    }

    fn fallback() -> Self {
        let state = State {
            name: NAME.to_owned(),
            short_name: SHORT_NAME.to_owned(),
            icon: None,
        };

        Self {
            state,
            side: None,
            updated_at: String::new(),
            updated_by: Value::Null,
        }
    }
}

pub(crate) async fn short_name(db: &Db) -> String {
    Brand::load(db)
        .await
        .map_or_else(|_| SHORT_NAME.to_owned(), |brand| brand.state.short_name)
}
