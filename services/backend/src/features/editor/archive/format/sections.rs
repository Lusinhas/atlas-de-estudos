#[derive(Clone, Copy)]
pub struct Section {
    pub name: &'static str,
    pub table: &'static str,
    pub key: &'static [&'static str],
}

pub const SECTIONS: &[Section] = &[
    section("institutions"),
    section("subjects"),
    section("assets"),
    section("exams"),
    section("courses"),
    section("modules"),
    section("lessons"),
    Section {
        name: "essays",
        table: "essay_prompts",
        key: &["id"],
    },
    section("questions"),
    Section {
        name: "course_lessons",
        table: "course_lessons",
        key: &["course_id", "lesson_id"],
    },
    Section {
        name: "lesson_studies",
        table: "lesson_studies",
        key: &["source_key"],
    },
    Section {
        name: "course_study_orders",
        table: "course_study_orders",
        key: &["course_slug"],
    },
    section("essay_models"),
    section("essay_repertoires"),
    section("training_tracks"),
    section("training_stages"),
    section("training_items"),
];

impl Section {
    pub fn find(name: &str) -> Option<Self> {
        SECTIONS
            .iter()
            .copied()
            .find(|section| section.name == name)
    }
}

pub fn camel(column: &str) -> String {
    let mut segments = column.split('_');
    let mut name = segments.next().unwrap_or_default().to_owned();
    for word in segments {
        let mut letters = word.chars();
        if let Some(first) = letters.next() {
            name.push(first.to_ascii_uppercase());
            name.extend(letters);
        }
    }

    name
}

const fn section(name: &'static str) -> Section {
    Section {
        name,
        table: name,
        key: &["id"],
    }
}
