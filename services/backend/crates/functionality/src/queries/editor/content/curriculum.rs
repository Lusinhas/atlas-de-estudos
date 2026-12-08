use worker::D1PreparedStatement;

use crate::models::editor::records::Change;
use atlas_infrastructure::data::store::Db;
use atlas_interface::response::Result;

pub(crate) const AREA: &str = "SELECT 1 AS found FROM areas WHERE slug=?";

pub(crate) const AREA_GUARD: &str = "SELECT 1 FROM areas WHERE slug=?";

pub(crate) const COURSE: &str = "SELECT 1 AS found FROM courses WHERE id=?";

pub(crate) fn taken(table: &str, scoped: bool) -> String {
    let scope = if scoped { " AND course_id=?3" } else { "" };

    format!("SELECT 1 AS taken FROM {table} WHERE slug=?1 AND id<>?2{scope}")
}

pub(crate) fn rename(db: &Db, change: &Change<'_>) -> Result<Vec<D1PreparedStatement>> {
    let Some(record) = change.previous.filter(|_| change.changes("slug")) else {
        return Ok(vec![]);
    };

    Ok(vec![db.sql(
        "UPDATE course_study_orders SET course_slug=? WHERE course_slug=?",
        &[change.merged("slug"), record["slug"].clone()],
    )?])
}
