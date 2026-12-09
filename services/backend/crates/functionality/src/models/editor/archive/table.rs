use atlas_interface::response::{Failure, Result};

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

macro_rules! table {
    ($name:literal, $columns:literal, $keys:literal) => {
        Table {
            name: $name,
            columns: $columns,
            keys: $keys,
        }
    };
}

pub const TABLES: &[Table] = &[
    table!("institutions", "id slug name short_name created_at", "id"),
    table!(
        "assets",
        "id key source_path bucket mime width height bytes alt caption credit blurhash created_at",
        "id"
    ),
    table!(
        "areas",
        "id slug name description position icon_preset icon_asset_id created_at",
        "id"
    ),
    table!(
        "subjects",
        "id slug name area parent_id position created_at",
        "id"
    ),
    table!(
        "courses",
        "id slug title area description cover_asset_id level position created_at icon_preset icon_asset_id",
        "id"
    ),
    table!("course_study_orders", "course_slug lessons", "course_slug"),
    table!(
        "modules",
        "id course_id slug title description position created_at",
        "id"
    ),
    table!(
        "exams",
        "id source_key institution_id year phase booklet kind title source_url answer_url question_count metadata created_at",
        "id"
    ),
    table!(
        "questions",
        "id source_key exam_id number code subject_id topic_id kind difficulty statement context statement_text answer source_url page metadata has_solution created_at",
        "id"
    ),
    table!(
        "question_choices",
        "id question_id letter content asset_id position",
        "id"
    ),
    table!(
        "question_solutions",
        "id question_id title steps why parts source_provider source_url source_page author kind created_at",
        "id"
    ),
    table!(
        "lessons",
        "id source_key module_id slug title subtitle content search_text cover_asset_id reading_minutes published_at position created_at kind",
        "id"
    ),
    table!(
        "course_lessons",
        "course_id lesson_id position",
        "course_id,lesson_id"
    ),
    table!("lesson_studies", "source_key document", "source_key"),
    table!(
        "essay_prompts",
        "id source_key slug institution_id year title theme context source_url cover_asset_id created_at metadata",
        "id"
    ),
    table!(
        "essay_models",
        "id source_key slug prompt_id institution_id board year title theme author genre score max_score content comments source_url criteria_url created_at",
        "id"
    ),
    table!(
        "essay_repertoires",
        "id source_key slug name author idea uses limit_note source_url created_at",
        "id"
    ),
    table!(
        "training_tracks",
        "id slug title description area cover_asset_id position created_at",
        "id"
    ),
    table!(
        "training_stages",
        "id track_id slug title description position created_at",
        "id"
    ),
    table!(
        "training_items",
        "id stage_id kind lesson_id question_id essay_prompt_id position note created_at",
        "id"
    ),
];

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
