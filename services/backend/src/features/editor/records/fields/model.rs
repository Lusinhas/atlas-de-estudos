use super::value::Rule::{self, *};

pub(crate) struct Resource {
    pub name: &'static str,
    pub table: &'static str,
    pub(super) fields: &'static [(&'static str, &'static str, Rule, bool)],
}

impl Resource {
    pub fn read(name: &str) -> Option<Self> {
        let (name, table, fields): (_, _, &[_]) = match name {
            "questions" => (
                "questions",
                "questions",
                &[
                    ("examId", "exam_id", Link("exams"), true),
                    ("number", "number", Number(1, 10_000), true),
                    ("kind", "kind", Choice(&["objetiva", "discursiva"]), false),
                    ("code", "code", Text(120), false),
                    (
                        "answer",
                        "answer",
                        Choice(&["A", "B", "C", "D", "E"]),
                        false,
                    ),
                    (
                        "statement",
                        "statement",
                        Document(Some("statement_text")),
                        true,
                    ),
                    ("context", "context", Document(None), false),
                ],
            ),
            "lessons" => (
                "lessons",
                "lessons",
                &[
                    ("moduleId", "module_id", Link("modules"), true),
                    ("slug", "slug", Slug, true),
                    ("title", "title", Text(240), true),
                    ("subtitle", "subtitle", Text(360), false),
                    ("content", "content", Document(Some("search_text")), true),
                    ("published", "published_at", Toggle, false),
                ],
            ),
            "exams" => (
                "exams",
                "exams",
                &[
                    (
                        "institutionId",
                        "institution_id",
                        Link("institutions"),
                        true,
                    ),
                    ("year", "year", Number(1800, 2200), true),
                    ("title", "title", Text(240), true),
                    ("phase", "phase", Text(120), false),
                    ("booklet", "booklet", Text(120), false),
                ],
            ),
            "essays" => (
                "essays",
                "essay_prompts",
                &[
                    ("slug", "slug", Slug, true),
                    (
                        "institutionId",
                        "institution_id",
                        Link("institutions"),
                        false,
                    ),
                    ("year", "year", Number(1800, 2200), true),
                    ("title", "title", Text(240), true),
                    ("theme", "theme", Text(600), true),
                    ("context", "context", Document(None), true),
                ],
            ),
            _ => return None,
        };

        Some(Self {
            name,
            table,
            fields,
        })
    }

    pub fn transcribed(&self) -> bool {
        matches!(self.name, "questions" | "essays")
    }
}
