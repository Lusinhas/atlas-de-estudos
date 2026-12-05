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
                    (
                        "kind",
                        "kind",
                        Choice(&["objetiva", "discursiva", "redacao"]),
                        false,
                    ),
                    (
                        "difficulty",
                        "difficulty",
                        Choice(&["facil", "medio", "dificil"]),
                        false,
                    ),
                    ("subjectId", "subject_id", Link("subjects"), false),
                    ("topicId", "topic_id", Link("subjects"), false),
                    ("sourceUrl", "source_url", Url, false),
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
                    (
                        "kind",
                        "kind",
                        Choice(&[
                            "base",
                            "sub",
                            "advanced",
                            "exam",
                            "extension",
                            "unit",
                            "strategy",
                        ]),
                        false,
                    ),
                    (
                        "readingMinutes",
                        "reading_minutes",
                        Number(0, 10_000),
                        false,
                    ),
                    ("position", "position", Number(0, 1_000_000), false),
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
                    (
                        "kind",
                        "kind",
                        Choice(&[
                            "vestibular",
                            "enem",
                            "simulado",
                            "diagnostico",
                            "outro",
                        ]),
                        false,
                    ),
                    ("sourceUrl", "source_url", Url, false),
                    ("answerUrl", "answer_url", Url, false),
                    ("metadata", "metadata", Object, false),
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
                    ("sourceUrl", "source_url", Url, false),
                ],
            ),
            "assets" => (
                "assets",
                "assets",
                &[
                    ("alt", "alt", Text(500), false),
                    ("caption", "caption", Text(1500), false),
                    ("credit", "credit", Text(400), false),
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
