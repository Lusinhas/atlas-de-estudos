pub(super) struct Removal {
    pub table: &'static str,
    pub label: &'static str,
    pub guard: &'static str,
}

pub(super) fn resource(name: &str) -> Option<Removal> {
    Some(match name {
        "lessons" => Removal {
            table: "lessons",
            label: "lesson",
            guard: "NOT EXISTS(SELECT 1 FROM training_items WHERE lesson_id=entry.id)
                AND NOT EXISTS(SELECT 1 FROM course_lessons WHERE lesson_id=entry.id)
                AND NOT EXISTS(SELECT 1 FROM lesson_studies WHERE source_key=entry.source_key)
                AND NOT EXISTS(SELECT 1 FROM course_study_orders o, json_each(
                    CASE WHEN json_valid(o.lessons) THEN o.lessons ELSE '[]' END
                ) membership WHERE membership.value=entry.slug)",
        },
        "exams" => Removal {
            table: "exams",
            label: "exam",
            guard: "NOT EXISTS(SELECT 1 FROM questions WHERE exam_id=entry.id)
                AND NOT EXISTS(SELECT 1 FROM exams variant WHERE variant.id<>entry.id
                    AND (CASE WHEN json_valid(variant.metadata)
                     THEN variant.metadata->>'$.relatedExamSourceKey' END)=entry.source_key)",
        },
        "essays" => Removal {
            table: "essay_prompts",
            label: "essay",
            guard: "NOT EXISTS(SELECT 1 FROM training_items WHERE essay_prompt_id=entry.id)
                AND NOT EXISTS(SELECT 1 FROM essay_models WHERE prompt_id=entry.id)",
        },
        _ => return None,
    })
}
