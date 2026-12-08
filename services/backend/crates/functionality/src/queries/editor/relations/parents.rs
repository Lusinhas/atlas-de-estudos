use serde_json::Value;
use std::collections::BTreeMap;
use worker::D1PreparedStatement;

use atlas_infrastructure::data::store::Db;
use atlas_interface::response::Result;

const PARENTS: [(&str, &str); 9] = [
    ("institution_id", "institutions"),
    ("module_id", "modules"),
    ("course_id", "courses"),
    ("exam_id", "exams"),
    ("subject_id", "subjects"),
    ("topic_id", "subjects"),
    ("cover_asset_id", "assets"),
    ("icon_asset_id", "assets"),
    ("asset_id", "assets"),
];

pub(crate) fn check_links(
    db: &Db,
    values: &BTreeMap<String, Value>,
) -> Result<Vec<D1PreparedStatement>> {
    let mut guards = vec![];

    for (field, table) in PARENTS {
        if let Some(id) = values.get(field).filter(|s| !s.is_null()) {
            guards.push(db.guard(
                &format!("SELECT 1 FROM {table} WHERE id=?"),
                std::slice::from_ref(id),
            )?);
        }
    }

    Ok(guards)
}
