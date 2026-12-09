use serde_json::Value;
use std::collections::BTreeMap;
use worker::D1PreparedStatement;

use atlas_infrastructure::queries::Db;
use atlas_interface::models::Result;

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

#[cfg(all(test, not(target_arch = "wasm32")))]
mod tests {
    use super::PARENTS;
    use crate::queries::fixture::database;

    #[test]
    fn every_parent_guard_reads_an_existing_table() {
        let db = database();

        for (field, table) in PARENTS {
            let query = format!("SELECT 1 FROM {table} WHERE id=?");
            let found = db.prepare(&query).unwrap().exists(["ausente"]).unwrap();

            assert!(!found, "{field}");
        }
    }
}
