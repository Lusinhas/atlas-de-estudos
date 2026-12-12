use super::registry::TABLES;
use atlas_interface::models::{Failure, Result};

#[derive(Clone, Copy)]
pub struct Table {
    pub name: &'static str,
    pub columns: &'static str,
    pub keys: &'static str,
}

impl Table {
    pub fn section(self) -> &'static str {
        if self.name == "essay_prompts" {
            "essays"
        } else {
            self.name
        }
    }

    pub fn independent(self) -> bool {
        !matches!(self.name, "question_choices" | "question_solutions")
    }
}

pub fn table(name: &str) -> Result<Table> {
    TABLES
        .iter()
        .copied()
        .find(|s| s.name == name || s.section() == name)
        .ok_or_else(Failure::input)
}

macro_rules! entry {
    ($name:literal, $columns:literal, $keys:literal) => {
        Table {
            name: $name,
            columns: $columns,
            keys: $keys,
        }
    };
}

pub(super) use entry;

#[cfg(test)]
mod tests {
    use super::table;
    use crate::services::editor::archive::unpack::unpack;

    #[test]
    fn archive_catalog_only_contains_public_material() {
        for name in [
            "admin_users",
            "admin_sessions",
            "student_notebook",
            "student_notebook_usage",
            "site_identity",
            "site_icons",
            "lessonEdits",
        ] {
            assert!(table(name).is_err());
        }

        assert!(!table("assets").unwrap().projection().contains("object_key"));
        assert!(unpack(b"arbitrary file").is_err());
    }
}
