use super::section::{SECTIONS, Section};
use atlas_interface::models::{Failure, Result};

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
