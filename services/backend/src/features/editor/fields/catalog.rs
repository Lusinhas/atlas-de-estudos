use crate::platform::http::response::{Failure, Result};

#[derive(Clone, Copy)]
pub struct Section {
    pub name: &'static str,
    pub table: &'static str,
    pub columns: &'static str,
    pub required: &'static str,
    pub search: &'static str,
}

pub fn section(name: &str) -> Result<Section> {
    let config = match name {
        "questions" => (
            "questions",
            "questions",
            "source_key exam_id number code subject_id topic_id kind difficulty statement context answer source_url page metadata",
            "exam_id number statement",
            "statement_text",
        ),
        "lessons" => (
            "lessons",
            "lessons",
            "source_key module_id slug title subtitle content cover_asset_id reading_minutes published_at position kind",
            "module_id slug title content",
            "title",
        ),
        "exams" => (
            "exams",
            "exams",
            "source_key institution_id year phase booklet kind title source_url answer_url metadata",
            "institution_id year title",
            "title",
        ),
        "essays" => (
            "essays",
            "essay_prompts",
            "source_key slug institution_id year title theme context source_url cover_asset_id metadata",
            "slug year title theme",
            "title",
        ),
        "institutions" => (
            "institutions",
            "institutions",
            "slug short_name name",
            "slug short_name name",
            "name",
        ),
        "modules" => ("modules", "modules", "", "", "title"),
        "assets" => ("assets", "assets", "alt caption credit", "", "key"),
        _ => return Err(Failure::missing()),
    };

    Ok(Section {
        name: config.0,
        table: config.1,
        columns: config.2,
        required: config.3,
        search: config.4,
    })
}
