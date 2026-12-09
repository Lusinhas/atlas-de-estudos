use atlas_interface::response::{Failure, Result};

#[derive(Clone, Copy)]
pub struct Section {
    pub name: &'static str,
    pub table: &'static str,
    pub columns: &'static str,
    pub required: &'static str,
    pub search: &'static str,
}

macro_rules! section {
    (
        $name:literal,
        $table:literal,
        $columns:literal,
        $required:literal,
        $search:literal
    ) => {
        Section {
            name: $name,
            table: $table,
            columns: $columns,
            required: $required,
            search: $search,
        }
    };
}

const SECTIONS: &[Section] = &[
    section!(
        "questions",
        "questions",
        "source_key exam_id number code subject_id topic_id kind difficulty statement context answer source_url page metadata",
        "exam_id number statement",
        "statement_text"
    ),
    section!(
        "lessons",
        "lessons",
        "source_key module_id slug title subtitle content cover_asset_id reading_minutes published_at position kind",
        "module_id slug title content",
        "title"
    ),
    section!(
        "exams",
        "exams",
        "source_key institution_id year phase booklet kind title source_url answer_url metadata",
        "institution_id year title",
        "title"
    ),
    section!(
        "essays",
        "essay_prompts",
        "source_key slug institution_id year title theme context source_url cover_asset_id metadata",
        "slug year title theme",
        "title"
    ),
    section!(
        "institutions",
        "institutions",
        "slug short_name name",
        "slug short_name name",
        "name"
    ),
    section!(
        "areas",
        "areas",
        "slug name description position icon_preset icon_asset_id",
        "slug name",
        "name"
    ),
    section!(
        "courses",
        "courses",
        "slug title area description level position icon_preset icon_asset_id",
        "slug title area",
        "title"
    ),
    section!(
        "modules",
        "modules",
        "course_id slug title description position",
        "course_id slug title",
        "title"
    ),
    section!("assets", "assets", "alt caption credit", "", "key"),
];

pub fn section(name: &str) -> Result<Section> {
    SECTIONS
        .iter()
        .copied()
        .find(|section| section.name == name)
        .ok_or_else(Failure::missing)
}

pub fn names() -> impl Iterator<Item = &'static str> {
    SECTIONS.iter().map(|section| section.name)
}

#[cfg(all(test, not(target_arch = "wasm32")))]
mod tests {
    use super::{names, section};

    #[test]
    fn editorial_sections_include_categories_disciplines_and_stages() {
        let listed = names().collect::<Vec<_>>();
        let courses = section("courses").unwrap();

        for name in ["areas", "courses", "modules"] {
            assert!(listed.contains(&name), "{name}");
        }

        assert_eq!(courses.required, "slug title area");
        assert_eq!(courses.search, "title");
        assert!(courses.columns.contains("icon_preset icon_asset_id"));
        assert_eq!(section("modules").unwrap().required, "course_id slug title");
        assert_eq!(section("areas").unwrap().required, "slug name");
    }
}
